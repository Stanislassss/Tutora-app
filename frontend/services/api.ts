import axios, { type AxiosInstance, type AxiosError } from "axios"
import AsyncStorage from "@react-native-async-storage/async-storage"

const getApiUrl = () => {
  const envUrl = process.env.EXPO_PUBLIC_API_URL
  if (envUrl) {
    return envUrl
  }
  // Default fallback for local development
  return "http://localhost:8000/api"
}

const API_URL = getApiUrl()
const API_TIMEOUT = Number.parseInt(process.env.EXPO_PUBLIC_API_TIMEOUT || "30000", 10)

interface ApiResponse<T> {
  data: T
  status: number
  message?: string
}

class ApiService {
  private api: AxiosInstance
  private token: string | null = null

  constructor() {
    this.api = axios.create({
      baseURL: API_URL,
      timeout: API_TIMEOUT,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    })

    // Request interceptor
    this.api.interceptors.request.use(
      async (config) => {
        const token = await AsyncStorage.getItem("access_token")
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }
        return config
      },
      (error) => Promise.reject(error),
    )

    // Response interceptor
    this.api.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest: any = error.config

        // Si erreur 401 et qu'on n'a pas déjà essayé de refresh
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true

          try {
            await this.refreshToken()
            // Réessayer la requête originale avec le nouveau token
            const token = await AsyncStorage.getItem("access_token")
            if (token) {
              originalRequest.headers.Authorization = `Bearer ${token}`
            }
            return this.api(originalRequest)
          } catch (refreshError) {
            // Si le refresh échoue, déconnecter l'utilisateur
            await this.logout()
            return Promise.reject(refreshError)
          }
        }

        return Promise.reject(error)
      },
    )

    console.log(" API Service initialized with URL:", API_URL)
  }

  /**
   * Authentication Methods
   */
  async login(email: string, password: string) {
    try {
      const response = await this.api.post("/auth/token/", { email, password })
      const { access, refresh } = response.data

      await AsyncStorage.multiSet([
        ["access_token", access],
        ["refresh_token", refresh],
      ])

      this.token = access
      this.api.defaults.headers.common["Authorization"] = `Bearer ${access}`

      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async register(userData: {
    email: string
    password: string
    password_confirm: string
    first_name: string
    last_name: string
    user_type: "student" | "tutor"
    phone_number?: string
    hourly_rate?: number
    currency?: string
  }) {
    try {
      const response = await this.api.post("/users/register/", userData)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async logout() {
    try {
      await AsyncStorage.multiRemove(["access_token", "refresh_token"])
      this.token = null
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async refreshToken() {
    try {
      const refresh = await AsyncStorage.getItem("refresh_token")
      if (!refresh) {
        await AsyncStorage.multiRemove(["access_token", "refresh_token"])
        throw new Error("No refresh token found")
      }

      const response = await this.api.post("/auth/token/refresh/", { refresh })
      const { access } = response.data

      await AsyncStorage.setItem("access_token", access)
      this.token = access
      this.api.defaults.headers.common["Authorization"] = `Bearer ${access}`

      return response.data
    } catch (error) {
      await this.logout()
      throw this.handleError(error)
    }
  }

  /**
   * User Methods
   */
  async getCurrentUser() {
    try {
      const response = await this.api.get("/users/me/")
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async updateProfile(data: any) {
    try {
      const response = await this.api.put("/users/update_profile/", data)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async getTutors(specialization?: string) {
    try {
      const params = specialization ? { specialization } : {}
      const response = await this.api.get("/users/tutors/", { params })
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  /**
   * Tutoring Methods
   */
  async getSubjects() {
    try {
      const response = await this.api.get("/tutoring/subjects/")
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async getSessions(status?: string) {
    try {
      const isAuth = await this.isAuthenticated()
      if (!isAuth) {
        console.log(" Not authenticated, skipping session load")
        return []
      }

      const params = status ? { status } : {}
      const response = await this.api.get("/tutoring/sessions/", { params })
      const data = response.data.results || response.data
      return Array.isArray(data) ? data : []
    } catch (error: any) {
      console.log(" Error loading sessions:", error)
      if (error.status === 401 || error.message === "No refresh token found") {
        return []
      }
      throw this.handleError(error)
    }
  }

  async createSession(data: any) {
    try {
      const response = await this.api.post("/tutoring/sessions/", data)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async getSessionDetail(id: number) {
    try {
      const response = await this.api.get(`/tutoring/sessions/${id}/`)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async cancelSession(id: number) {
    try {
      const response = await this.api.post(`/tutoring/sessions/${id}/cancel/`)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async completeSession(id: number) {
    try {
      const response = await this.api.post(`/tutoring/sessions/${id}/complete/`)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async startSession(id: number) {
    try {
      const response = await this.api.post(`/tutoring/sessions/${id}/start/`)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async getStudyMaterials(sessionId?: number) {
    try {
      const params = sessionId ? { session_id: sessionId } : {}
      const response = await this.api.get("/tutoring/materials/", { params })
      const data = response.data.results || response.data
      return Array.isArray(data) ? data : []
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async uploadStudyMaterial(data: FormData) {
    try {
      const response = await this.api.post("/tutoring/materials/", data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async deleteStudyMaterial(id: number) {
    try {
      const response = await this.api.delete(`/tutoring/materials/${id}/`)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  /**
   * Messaging Methods
   */
  async getConversations() {
    try {
      const response = await this.api.get("/messaging/conversations/")
      const data = response.data.results || response.data
      return Array.isArray(data) ? data : []
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async getOrCreateConversation(userId: number) {
    try {
      const response = await this.api.post("/messaging/conversations/get_or_create/", {
        other_user_id: userId,
      })
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async sendMessage(conversationId: number, content: string) {
    try {
      const response = await this.api.post(`/messaging/conversations/${conversationId}/send_message/`, { content })
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async getMessages(conversationId: number) {
    try {
      const response = await this.api.get(`/messaging/conversations/${conversationId}/messages/`)
      const data = response.data.results || response.data
      return Array.isArray(data) ? data : []
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async getNotifications() {
    try {
      const response = await this.api.get("/messaging/notifications/")
      const data = response.data.results || response.data
      return Array.isArray(data) ? data : []
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async getUnreadNotifications() {
    try {
      const response = await this.api.get("/messaging/notifications/unread/")
      const data = response.data.results || response.data
      return Array.isArray(data) ? data : []
    } catch (error) {
      throw this.handleError(error)
    }
  }

  /**
   * Progress Methods
   */
  async getProgress() {
    try {
      const response = await this.api.get("/progress/progress/")
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async getLearningGoals() {
    try {
      const response = await this.api.get("/progress/goals/")
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async createLearningGoal(data: any) {
    try {
      const response = await this.api.post("/progress/goals/", data)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  /**
   * Error Handling
   */
  private handleError(error: any) {
    if (error.response) {
      // Server responded with error status
      return {
        status: error.response.status,
        message: error.response.data?.message || error.response.data?.detail || "An error occurred",
        data: error.response.data,
      }
    } else if (error.request) {
      // Request made but no response
      return {
        status: 0,
        message: "No response from server",
      }
    } else {
      // Error in request setup
      return {
        status: 0,
        message: error.message || "An error occurred",
      }
    }
  }

  /**
   * Utility Methods
   */
  async isAuthenticated(): Promise<boolean> {
    const token = await AsyncStorage.getItem("access_token")
    return !!token
  }

  async getToken(): Promise<string | null> {
    return await AsyncStorage.getItem("access_token")
  }

  setToken(token: string) {
    this.token = token
  }
}

export default new ApiService()

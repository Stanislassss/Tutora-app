import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"
import AsyncStorage from "@react-native-async-storage/async-storage"
import ApiService from "@services/api"

interface User {
  id: number
  email: string
  first_name: string
  last_name: string
  user_type: "student" | "tutor" | "admin"
  profile_picture?: string
  bio?: string
  hourly_rate?: number
  currency?: string
  specializations?: string
  is_verified?: boolean
  rating?: number
  total_sessions?: number
}

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null

  // Actions
  login: (email: string, password: string) => Promise<void>
  register: (userData: any) => Promise<void>
  logout: () => Promise<void>
  loadUser: () => Promise<void>
  updateProfile: (data: any) => Promise<void>
  clearError: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null })
        try {
          await ApiService.login(email, password)
          await new Promise((resolve) => setTimeout(resolve, 500))

          const hasToken = await ApiService.isAuthenticated()
          if (!hasToken) {
            throw new Error("Authentication failed - no token stored")
          }

          const user = await ApiService.getCurrentUser()
          set({ user, isAuthenticated: true, isLoading: false })
        } catch (error: any) {
          console.log(" Login error:", error)
          set({
            error: error.message || "Login failed",
            isLoading: false,
            isAuthenticated: false,
            user: null,
          })
          throw error
        }
      },

      register: async (userData: any) => {
        set({ isLoading: true, error: null })
        try {
          await ApiService.register(userData)
          set({ isLoading: false })
        } catch (error: any) {
          set({
            error: error.message || "Registration failed",
            isLoading: false,
          })
          throw error
        }
      },

      logout: async () => {
        set({ isLoading: true })
        try {
          await ApiService.logout()
        } catch (error: any) {
          console.log(" Logout API error (non-critical):", error)
        } finally {
          await AsyncStorage.clear()
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          })
        }
      },

      loadUser: async () => {
        if (get().isLoading) {
          console.log(" LoadUser already in progress, skipping")
          return
        }

        set({ isLoading: true })
        try {
          const isAuth = await ApiService.isAuthenticated()
          if (isAuth) {
            const user = await ApiService.getCurrentUser()
            set({ user, isAuthenticated: true, isLoading: false })
          } else {
            set({
              user: null,
              isAuthenticated: false,
              isLoading: false,
            })
          }
        } catch (error) {
          console.log(" Error loading user:", error)
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
          })
        }
      },

      updateProfile: async (data: any) => {
        set({ isLoading: true, error: null })
        try {
          const updated = await ApiService.updateProfile(data)
          set({ user: updated, isLoading: false })
        } catch (error: any) {
          set({
            error: error.message || "Update failed",
            isLoading: false,
          })
          throw error
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: "auth-store",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
)

export const useAuth = () => {
  const store = useAuthStore()
  return {
    user: store.user,
    isAuthenticated: store.isAuthenticated,
    isLoading: store.isLoading,
    error: store.error,
    login: store.login,
    register: store.register,
    logout: store.logout,
    loadUser: store.loadUser,
    updateProfile: store.updateProfile,
    clearError: store.clearError,
  }
}

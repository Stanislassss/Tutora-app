import { create } from "zustand"
import ApiService from "@services/api"

interface Session {
  id: number
  tutor: number
  tutor_name: string
  student: number
  student_name: string
  subject: number
  subject_name: string
  title: string
  description: string
  scheduled_at: string
  duration_minutes: number
  status: "scheduled" | "ongoing" | "completed" | "cancelled"
  rate: string
  total_cost: string
  meeting_url?: string
  created_at: string
  updated_at: string
}

interface SessionState {
  sessions: Session[]
  isLoading: boolean
  error: string | null

  // Actions
  getSessions: (status?: string) => Promise<void>
  createSession: (data: any) => Promise<Session>
  cancelSession: (id: number) => Promise<void>
  completeSession: (id: number) => Promise<void>
  clearError: () => void
}

export const useSessionStore = create<SessionState>((set, get) => ({
  sessions: [],
  isLoading: false,
  error: null,

  getSessions: async (status?: string) => {
    if (get().isLoading) {
      console.log(" GetSessions already in progress, skipping")
      return
    }

    set({ isLoading: true, error: null })
    try {
      const data = await ApiService.getSessions(status)
      const sessionsArray = Array.isArray(data) ? data : []
      set({ sessions: sessionsArray, isLoading: false })
    } catch (error: any) {
      console.log(" Error loading sessions:", error)
      set({
        error: error.message || "Failed to fetch sessions",
        sessions: [],
        isLoading: false,
      })
    }
  },

  createSession: async (data: any) => {
    set({ isLoading: true, error: null })
    try {
      const session = await ApiService.createSession(data)
      set((state) => ({
        sessions: [...state.sessions, session],
        isLoading: false,
      }))
      return session
    } catch (error: any) {
      set({
        error: error.message || "Failed to create session",
        isLoading: false,
      })
      throw error
    }
  },

  cancelSession: async (id: number) => {
    try {
      await ApiService.cancelSession(id)
      set((state) => ({
        sessions: state.sessions.map((s) => (s.id === id ? { ...s, status: "cancelled" as const } : s)),
      }))
    } catch (error: any) {
      set({ error: error.message || "Failed to cancel session" })
      throw error
    }
  },

  completeSession: async (id: number) => {
    try {
      await ApiService.completeSession(id)
      set((state) => ({
        sessions: state.sessions.map((s) => (s.id === id ? { ...s, status: "completed" as const } : s)),
      }))
    } catch (error: any) {
      set({ error: error.message || "Failed to complete session" })
      throw error
    }
  },

  clearError: () => set({ error: null }),
}))

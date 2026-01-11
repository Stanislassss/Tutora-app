"use client"

import { useEffect, useRef } from "react"
import { useAuthStore } from "@store/authStore"

export function useAuth() {
  const { user, isAuthenticated, isLoading, error, loadUser } = useAuthStore()
  const hasLoadedRef = useRef(false)

  useEffect(() => {
    if (!hasLoadedRef.current && !user && !isLoading) {
      hasLoadedRef.current = true
      loadUser()
    }
  }, []) // Dépendances vides pour exécution unique

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
  }
}

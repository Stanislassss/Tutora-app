"use client"
import { Stack, useRouter, useSegments } from "expo-router"
import { useEffect } from "react"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import Toast from "react-native-toast-message"
import { useAuth } from "@hooks/useAuth"

export default function RootLayout() {
  const insets = useSafeAreaInsets()
  const { isAuthenticated, isLoading } = useAuth()
  const segments = useSegments()
  const router = useRouter()

  useEffect(() => {
    if (isLoading) return

    const inAuthGroup = segments[0] === "(auth)"
    const inAppGroup = segments[0] === "(app)"

    if (isAuthenticated && !inAppGroup) {
      router.replace("/(app)")
    } else if (!isAuthenticated && inAppGroup) {
      router.replace("/")
    }
  }, [isAuthenticated, segments, isLoading])

  if (isLoading) {
    return null
  }

  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          animationEnabled: true,
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(app)" options={{ headerShown: false }} />
      </Stack>
      <Toast />
    </>
  )
}

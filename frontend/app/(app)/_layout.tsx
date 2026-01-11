"use client"

import { Tabs } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { COLORS } from "@constants/colors"
import { useAuth } from "@hooks/useAuth"

export default function AppLayout() {
  const { user } = useAuth()
  const isTutor = user?.user_type === "tutor"

  console.log("User type:", user?.user_type, "isTutor:", isTutor)

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textLight,
        headerStyle: {
          backgroundColor: COLORS.background,
        },
        headerTintColor: COLORS.text,
        headerTitleStyle: {
          fontWeight: "600",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Accueil",
          tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />,
        }}
      />
      {!isTutor && (
        <Tabs.Screen
          name="explore"
          options={{
            title: "Explorer",
            tabBarIcon: ({ color, size }) => <Ionicons name="search" size={size} color={color} />,
          }}
        />
      )}
      {isTutor && (
        <Tabs.Screen
          name="explore"
          options={{
            href: null,
          }}
        />
      )}
      <Tabs.Screen
        name="sessions"
        options={{
          title: "Sessions",
          tabBarIcon: ({ color, size }) => <Ionicons name="calendar" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="resources"
        options={{
          title: "Ressources",
          tabBarIcon: ({ color, size }) => <Ionicons name="folder" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: "Messages",
          tabBarIcon: ({ color, size }) => <Ionicons name="chatbubble" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profil",
          tabBarIcon: ({ color, size }) => <Ionicons name="person" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="tutor-dashboard"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="tutor-profile"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="session-detail"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="message-conversation"
        options={{
          href: null,
        }}
      />
    </Tabs>
  )
}

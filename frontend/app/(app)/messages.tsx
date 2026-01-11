"use client"

import { useEffect, useState } from "react"
import { View, Text, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { router } from "expo-router"
import { useAuth } from "@hooks/useAuth"
import ApiService from "@services/api"
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES } from "@constants"

export default function MessagesScreen() {
  const { user } = useAuth()
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  const loadConversations = async () => {
    try {
      setLoading(true)
      const data = await ApiService.getConversations()
      setConversations(data || [])
    } catch (error) {
      console.error("Error loading conversations:", error)
      setConversations([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user) {
      loadConversations()
      const interval = setInterval(loadConversations, 10000)
      return () => clearInterval(interval)
    }
  }, [user])

  const onRefresh = async () => {
    setRefreshing(true)
    await loadConversations()
    setRefreshing(false)
  }

  const formatTime = (dateString: string) => {
    if (!dateString) return ""
    try {
      const date = new Date(dateString)
      const now = new Date()
      const diff = now.getTime() - date.getTime()
      const hours = Math.floor(diff / (1000 * 60 * 60))
      const days = Math.floor(hours / 24)

      if (days > 0) return `${days}j`
      if (hours > 0) return `${hours}h`
      const minutes = Math.floor(diff / (1000 * 60))
      return minutes > 0 ? `${minutes}min` : "maintenant"
    } catch {
      return ""
    }
  }

  const getOtherUser = (conversation: any) => {
    if (!conversation || !user) return null

    const participants = conversation.participants || []
    const participant1 = conversation.participant1
    const participant2 = conversation.participant2

    if (participants.length > 0) {
      return participants.find((p: any) => p.id !== user.id)
    }

    if (participant1 && participant2) {
      return participant1.id === user.id ? participant2 : participant1
    }

    return null
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      {loading && !refreshing ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator color={COLORS.primary} size="large" />
        </View>
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
          renderItem={({ item }) => {
            const otherUser = getOtherUser(item)
            const lastMessage = item.last_message

            if (!otherUser) return null

            return (
              <TouchableOpacity
                onPress={() => router.push(`/(app)/message-conversation?conversationId=${item.id}`)}
                style={{
                  backgroundColor: COLORS.surface,
                  marginHorizontal: SPACING.lg,
                  marginVertical: SPACING.sm,
                  borderRadius: BORDER_RADIUS.lg,
                  padding: SPACING.md,
                  borderWidth: 1,
                  borderColor: COLORS.border,
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <View
                  style={{
                    width: 50,
                    height: 50,
                    borderRadius: 25,
                    backgroundColor: COLORS.primaryLight,
                    justifyContent: "center",
                    alignItems: "center",
                    marginRight: SPACING.md,
                  }}
                >
                  <Ionicons name="person" size={24} color={COLORS.primary} />
                </View>

                <View style={{ flex: 1 }}>
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      marginBottom: SPACING.xs,
                    }}
                  >
                    <Text style={{ fontSize: FONT_SIZES.md, fontWeight: "600", color: COLORS.text }}>
                      {otherUser.first_name} {otherUser.last_name}
                    </Text>
                    {lastMessage?.created_at && (
                      <Text style={{ color: COLORS.textLight, fontSize: FONT_SIZES.xs }}>
                        {formatTime(lastMessage.created_at)}
                      </Text>
                    )}
                  </View>

                  {lastMessage ? (
                    <Text style={{ color: COLORS.textSecondary, fontSize: FONT_SIZES.sm }} numberOfLines={1}>
                      {lastMessage.sender === user?.id ? "Vous: " : ""}
                      {lastMessage.content}
                    </Text>
                  ) : (
                    <Text style={{ color: COLORS.textLight, fontSize: FONT_SIZES.sm, fontStyle: "italic" }}>
                      Nouvelle conversation
                    </Text>
                  )}
                </View>

                <Ionicons name="chevron-forward" size={24} color={COLORS.textLight} />
              </TouchableOpacity>
            )
          }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingVertical: SPACING.xxxl }}>
              <Ionicons name="chatbubbles-outline" size={64} color={COLORS.textLight} />
              <Text style={{ color: COLORS.textSecondary, fontSize: FONT_SIZES.md, marginTop: SPACING.md }}>
                Aucune conversation
              </Text>
              <Text
                style={{
                  color: COLORS.textLight,
                  fontSize: FONT_SIZES.sm,
                  marginTop: SPACING.sm,
                  textAlign: "center",
                  paddingHorizontal: SPACING.xl,
                }}
              >
                {user?.user_type === "tutor"
                  ? "Vos conversations avec les apprenants apparaîtront ici"
                  : "Trouvez un tuteur et envoyez-lui un message pour commencer"}
              </Text>
            </View>
          }
        />
      )}
    </View>
  )
}

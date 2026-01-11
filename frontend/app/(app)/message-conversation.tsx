"use client"

import { useEffect, useState, useRef } from "react"
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useLocalSearchParams } from "expo-router"
import { useAuth } from "@hooks/useAuth"
import ApiService from "@services/api"
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES } from "@constants"
import Toast from "react-native-toast-message"

export default function MessageConversationScreen() {
  const { conversationId, tutorId } = useLocalSearchParams()
  const { user } = useAuth()
  const [conversation, setConversation] = useState<any>(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState("")
  const [loading, setLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const flatListRef = useRef<FlatList>(null)

  const loadConversation = async () => {
    try {
      setLoading(true)
      let conv: any

      if (conversationId) {
        conv = { id: conversationId }
      } else if (tutorId) {
        conv = await ApiService.getOrCreateConversation(Number(tutorId))
      }

      if (conv) {
        setConversation(conv)
        const msgs = await ApiService.getMessages(conv.id)
        setMessages(msgs.reverse())
      }
    } catch (error) {
      console.error("Error loading conversation:", error)
      Toast.show({
        type: "error",
        text1: "Erreur",
        text2: "Impossible de charger la conversation",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadConversation()
    const interval = setInterval(loadConversation, 5000)
    return () => clearInterval(interval)
  }, [conversationId, tutorId])

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !conversation) return

    try {
      setSending(true)
      await ApiService.sendMessage(conversation.id, newMessage.trim())
      setNewMessage("")
      await loadConversation()
      flatListRef.current?.scrollToEnd({ animated: true })
    } catch (error) {
      console.error("Error sending message:", error)
      Toast.show({
        type: "error",
        text1: "Erreur",
        text2: "Impossible d'envoyer le message",
      })
    } finally {
      setSending(false)
    }
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator color={COLORS.primary} size="large" />
      </View>
    )
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1, backgroundColor: COLORS.background }}
      keyboardVerticalOffset={100}
    >
      <View style={{ flex: 1 }}>
        {messages.length > 0 ? (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item: any) => item.id.toString()}
            renderItem={({ item }) => {
              const isMe = item.sender === user?.id
              return (
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: isMe ? "flex-end" : "flex-start",
                    paddingHorizontal: SPACING.lg,
                    paddingVertical: SPACING.xs,
                  }}
                >
                  <View
                    style={{
                      maxWidth: "75%",
                      backgroundColor: isMe ? COLORS.primary : COLORS.surface,
                      borderRadius: BORDER_RADIUS.lg,
                      padding: SPACING.md,
                      borderBottomRightRadius: isMe ? 4 : BORDER_RADIUS.lg,
                      borderBottomLeftRadius: isMe ? BORDER_RADIUS.lg : 4,
                    }}
                  >
                    <Text
                      style={{
                        color: isMe ? COLORS.white : COLORS.text,
                        fontSize: FONT_SIZES.md,
                        marginBottom: SPACING.xs,
                      }}
                    >
                      {item.content}
                    </Text>
                    <Text
                      style={{
                        color: isMe ? COLORS.white : COLORS.textLight,
                        fontSize: FONT_SIZES.xs,
                        opacity: 0.7,
                        alignSelf: "flex-end",
                      }}
                    >
                      {formatTime(item.created_at)}
                    </Text>
                  </View>
                </View>
              )
            }}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
            contentContainerStyle={{ paddingVertical: SPACING.md }}
          />
        ) : (
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <Ionicons name="chatbubbles-outline" size={64} color={COLORS.textLight} />
            <Text style={{ color: COLORS.textSecondary, fontSize: FONT_SIZES.md, marginTop: SPACING.md }}>
              Aucun message pour le moment
            </Text>
            <Text style={{ color: COLORS.textLight, fontSize: FONT_SIZES.sm, marginTop: SPACING.sm }}>
              Envoyez un message pour démarrer la conversation
            </Text>
          </View>
        )}
      </View>

      <View
        style={{
          flexDirection: "row",
          padding: SPACING.md,
          backgroundColor: COLORS.surface,
          borderTopWidth: 1,
          borderTopColor: COLORS.border,
          alignItems: "center",
          gap: SPACING.sm,
        }}
      >
        <TextInput
          style={{
            flex: 1,
            backgroundColor: COLORS.background,
            borderRadius: BORDER_RADIUS.full,
            paddingHorizontal: SPACING.md,
            paddingVertical: SPACING.sm,
            fontSize: FONT_SIZES.md,
            color: COLORS.text,
            maxHeight: 100,
          }}
          placeholder="Écrivez un message..."
          placeholderTextColor={COLORS.textLight}
          value={newMessage}
          onChangeText={setNewMessage}
          multiline
          editable={!sending}
        />
        <TouchableOpacity
          onPress={handleSendMessage}
          disabled={!newMessage.trim() || sending}
          style={{
            backgroundColor: newMessage.trim() && !sending ? COLORS.primary : COLORS.border,
            width: 44,
            height: 44,
            borderRadius: 22,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {sending ? (
            <ActivityIndicator color={COLORS.white} size="small" />
          ) : (
            <Ionicons name="send" size={20} color={COLORS.white} />
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  )
}

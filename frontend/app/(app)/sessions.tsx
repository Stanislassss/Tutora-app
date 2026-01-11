"use client"

import { useEffect, useState } from "react"
import { View, Text, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator } from "react-native"
import { useSessionStore } from "@store/sessionStore"
import { useAuth } from "@store/authStore"
import { formatDateTime } from "@utils/formatters"
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES } from "@constants"
import { useRouter } from "expo-router"

export default function SessionsScreen() {
  const { sessions, getSessions, isLoading } = useSessionStore()
  const { user } = useAuth()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<"scheduled" | "completed">("scheduled")
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    getSessions(activeTab)
  }, [activeTab])

  const onRefresh = async () => {
    setRefreshing(true)
    await getSessions(activeTab)
    setRefreshing(false)
  }

  const filteredSessions = sessions.filter((s) => s.status === activeTab)

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <View
        style={{
          flexDirection: "row",
          borderBottomWidth: 1,
          borderBottomColor: COLORS.border,
          paddingHorizontal: SPACING.lg,
        }}
      >
        <TouchableOpacity
          onPress={() => setActiveTab("scheduled")}
          style={{
            flex: 1,
            paddingVertical: SPACING.md,
            borderBottomWidth: activeTab === "scheduled" ? 2 : 0,
            borderBottomColor: COLORS.primary,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontWeight: activeTab === "scheduled" ? "600" : "400",
              color: activeTab === "scheduled" ? COLORS.primary : COLORS.textSecondary,
              fontSize: FONT_SIZES.md,
            }}
          >
            {user?.user_type === "tutor" ? "Programmées" : "À venir"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab("completed")}
          style={{
            flex: 1,
            paddingVertical: SPACING.md,
            borderBottomWidth: activeTab === "completed" ? 2 : 0,
            borderBottomColor: COLORS.primary,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontWeight: activeTab === "completed" ? "600" : "400",
              color: activeTab === "completed" ? COLORS.primary : COLORS.textSecondary,
              fontSize: FONT_SIZES.md,
            }}
          >
            Terminées
          </Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator color={COLORS.primary} size="large" />
        </View>
      ) : (
        <FlatList
          data={filteredSessions}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => router.push(`/(app)/session-detail?id=${item.id}`)}
              style={{
                backgroundColor: COLORS.surface,
                marginHorizontal: SPACING.lg,
                marginVertical: SPACING.sm,
                borderRadius: BORDER_RADIUS.lg,
                padding: SPACING.md,
                borderWidth: 1,
                borderColor: COLORS.border,
              }}
            >
              <Text
                style={{ fontSize: FONT_SIZES.lg, fontWeight: "600", color: COLORS.text, marginBottom: SPACING.sm }}
              >
                {item.title}
              </Text>

              <Text style={{ color: COLORS.textSecondary, fontSize: FONT_SIZES.sm, marginBottom: SPACING.xs }}>
                {user?.user_type === "tutor" ? `Avec ${item.student_name}` : `Avec ${item.tutor_name}`}
              </Text>

              <View style={{ marginBottom: SPACING.sm }}>
                <Text style={{ color: COLORS.textSecondary, fontSize: FONT_SIZES.sm }}>
                  {formatDateTime(item.scheduled_at)}
                </Text>
                <Text style={{ color: COLORS.textLight, fontSize: FONT_SIZES.sm }}>
                  {item.duration_minutes} minutes
                </Text>
              </View>

              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={{ color: COLORS.success, fontWeight: "600" }}>
                  {item.total_cost} {item.currency || "XAF"}
                </Text>
                <View
                  style={{
                    backgroundColor: item.status === "scheduled" ? COLORS.primaryLight : COLORS.success,
                    paddingHorizontal: SPACING.md,
                    paddingVertical: SPACING.xs,
                    borderRadius: BORDER_RADIUS.md,
                  }}
                >
                  <Text
                    style={{
                      color: item.status === "scheduled" ? COLORS.primary : COLORS.white,
                      fontSize: FONT_SIZES.sm,
                      fontWeight: "600",
                    }}
                  >
                    {item.status === "scheduled" ? "Programmée" : "Terminée"}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingVertical: SPACING.xxxl }}>
              <Text style={{ color: COLORS.textSecondary, fontSize: FONT_SIZES.md, textAlign: "center" }}>
                {activeTab === "scheduled" ? "Aucune session programmée" : "Aucune session terminée"}
              </Text>
              {activeTab === "scheduled" && user?.user_type === "student" && (
                <TouchableOpacity onPress={() => router.push("/(app)/explore")} style={{ marginTop: SPACING.md }}>
                  <Text style={{ color: COLORS.primary, fontWeight: "600" }}>Trouver un tuteur</Text>
                </TouchableOpacity>
              )}
            </View>
          }
        />
      )}
    </View>
  )
}

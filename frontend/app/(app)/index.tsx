"use client"

import { useEffect, useState, useRef } from "react"
import { View, Text, ScrollView, TouchableOpacity, FlatList, RefreshControl, ActivityIndicator } from "react-native"
import { router } from "expo-router"
import { useAuth } from "@hooks/useAuth"
import ApiService from "@services/api"
import { formatDateTime } from "@utils/formatters"
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES } from "@constants"

export default function HomeScreen() {
  const { user } = useAuth()
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const hasLoadedRef = useRef(false)

  const loadSessions = async () => {
    try {
      setLoading(true)
      const data = await ApiService.getSessions("scheduled")
      setSessions(data.slice(0, 5))
    } catch (error) {
      console.error("Error loading sessions:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!hasLoadedRef.current && user) {
      hasLoadedRef.current = true
      loadSessions()
    }
  }, [user]) // Dépendre de user pour charger quand l'utilisateur est disponible

  const onRefresh = async () => {
    setRefreshing(true)
    await loadSessions()
    setRefreshing(false)
  }

  return (
    <ScrollView
      contentContainerStyle={{ paddingHorizontal: SPACING.lg, paddingVertical: SPACING.lg }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={{ marginBottom: SPACING.xl }}>
        <Text style={{ fontSize: FONT_SIZES.h3, fontWeight: "700", color: COLORS.text, marginBottom: SPACING.sm }}>
          Bienvenue, {user?.first_name || "Utilisateur"}!
        </Text>
        <Text style={{ fontSize: FONT_SIZES.md, color: COLORS.textSecondary }}>
          {user?.user_type === "tutor" ? "Gérez vos sessions de tutorat" : "Continuez votre apprentissage"}
        </Text>
      </View>

      <View style={{ flexDirection: "row", gap: SPACING.md, marginBottom: SPACING.xl }}>
        {user?.user_type === "student" && (
          <TouchableOpacity
            onPress={() => router.push("/(app)/explore")}
            style={{
              flex: 1,
              backgroundColor: COLORS.primary,
              paddingVertical: SPACING.lg,
              borderRadius: BORDER_RADIUS.lg,
              alignItems: "center",
            }}
          >
            <Text style={{ color: COLORS.white, fontWeight: "600", fontSize: FONT_SIZES.md }}>Trouver un tuteur</Text>
          </TouchableOpacity>
        )}

        {user?.user_type === "tutor" && (
          <TouchableOpacity
            onPress={() => router.push("/(app)/tutor-dashboard")}
            style={{
              flex: 1,
              backgroundColor: COLORS.primary,
              paddingVertical: SPACING.lg,
              borderRadius: BORDER_RADIUS.lg,
              alignItems: "center",
            }}
          >
            <Text style={{ color: COLORS.white, fontWeight: "600", fontSize: FONT_SIZES.md }}>Tableau de bord</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          onPress={() => router.push("/(app)/sessions")}
          style={{
            flex: 1,
            backgroundColor: COLORS.secondary,
            paddingVertical: SPACING.lg,
            borderRadius: BORDER_RADIUS.lg,
            alignItems: "center",
          }}
        >
          <Text style={{ color: COLORS.white, fontWeight: "600", fontSize: FONT_SIZES.md }}>Mes sessions</Text>
        </TouchableOpacity>
      </View>

      <View style={{ marginBottom: SPACING.lg }}>
        <Text style={{ fontSize: FONT_SIZES.lg, fontWeight: "700", color: COLORS.text, marginBottom: SPACING.md }}>
          {user?.user_type === "tutor" ? "Prochaines sessions" : "Séances à venir"}
        </Text>

        {loading ? (
          <ActivityIndicator color={COLORS.primary} size="large" />
        ) : sessions.length > 0 ? (
          <FlatList
            scrollEnabled={false}
            data={sessions}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => router.push(`/(app)/session-detail?id=${item.id}`)}
                style={{
                  backgroundColor: COLORS.surface,
                  borderRadius: BORDER_RADIUS.lg,
                  padding: SPACING.md,
                  marginBottom: SPACING.md,
                  borderLeftWidth: 4,
                  borderLeftColor: COLORS.primary,
                }}
              >
                <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: SPACING.sm }}>
                  <Text style={{ fontWeight: "600", color: COLORS.text, fontSize: FONT_SIZES.md }}>{item.title}</Text>
                  <Text style={{ color: COLORS.success, fontWeight: "600" }}>
                    {item.total_cost} {item.currency || "XAF"}
                  </Text>
                </View>
                <Text style={{ color: COLORS.textSecondary, fontSize: FONT_SIZES.sm, marginBottom: SPACING.sm }}>
                  {formatDateTime(item.scheduled_at)}
                </Text>
                <Text style={{ color: COLORS.textLight, fontSize: FONT_SIZES.sm }}>
                  {user?.user_type === "tutor" ? `Avec ${item.student_name}` : `Avec ${item.tutor_name}`}
                </Text>
              </TouchableOpacity>
            )}
          />
        ) : (
          <View style={{ alignItems: "center", paddingVertical: SPACING.xl }}>
            <Text style={{ color: COLORS.textSecondary, fontSize: FONT_SIZES.md }}>Aucune session à venir</Text>
            {user?.user_type === "student" && (
              <TouchableOpacity onPress={() => router.push("/(app)/explore")} style={{ marginTop: SPACING.md }}>
                <Text style={{ color: COLORS.primary, fontWeight: "600" }}>Trouver un tuteur</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </ScrollView>
  )
}

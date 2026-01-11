"use client"

import { useEffect, useState } from "react"
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, FlatList } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { router } from "expo-router"
import { useAuth } from "@hooks/useAuth"
import ApiService from "@services/api"
import { formatDateTime, formatCurrency } from "@utils/formatters"
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES } from "@constants"
import Toast from "react-native-toast-message"

export default function TutorDashboardScreen() {
  const { user } = useAuth()
  const [sessions, setSessions] = useState([])
  const [stats, setStats] = useState({
    totalSessions: 0,
    upcomingSessions: 0,
    completedSessions: 0,
    totalEarnings: 0,
  })
  const [loading, setLoading] = useState(false)

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      const allSessions = await ApiService.getSessions()

      setSessions(allSessions.filter((s: any) => s.status === "scheduled").slice(0, 5))

      const upcoming = allSessions.filter((s: any) => s.status === "scheduled").length
      const completed = allSessions.filter((s: any) => s.status === "completed").length
      const earnings = allSessions
        .filter((s: any) => s.status === "completed")
        .reduce((sum: number, s: any) => sum + Number.parseFloat(s.total_cost), 0)

      setStats({
        totalSessions: allSessions.length,
        upcomingSessions: upcoming,
        completedSessions: completed,
        totalEarnings: earnings,
      })
    } catch (error) {
      console.error("Error loading dashboard:", error)
      Toast.show({
        type: "error",
        text1: "Erreur",
        text2: "Impossible de charger le tableau de bord",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboardData()
  }, [])

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator color={COLORS.primary} size="large" />
      </View>
    )
  }

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: SPACING.lg, paddingVertical: SPACING.lg }}>
      <View style={{ marginBottom: SPACING.xl }}>
        <Text style={{ fontSize: FONT_SIZES.h3, fontWeight: "700", color: COLORS.text, marginBottom: SPACING.sm }}>
          Tableau de bord tuteur
        </Text>
        <Text style={{ fontSize: FONT_SIZES.md, color: COLORS.textSecondary }}>Bienvenue, {user?.first_name}</Text>
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: SPACING.md, marginBottom: SPACING.xl }}>
        <View
          style={{
            flex: 1,
            minWidth: "45%",
            backgroundColor: COLORS.primary,
            padding: SPACING.md,
            borderRadius: BORDER_RADIUS.lg,
          }}
        >
          <Text style={{ color: COLORS.white, fontSize: FONT_SIZES.sm, marginBottom: SPACING.xs }}>
            Sessions totales
          </Text>
          <Text style={{ color: COLORS.white, fontSize: FONT_SIZES.h2, fontWeight: "700" }}>{stats.totalSessions}</Text>
        </View>

        <View
          style={{
            flex: 1,
            minWidth: "45%",
            backgroundColor: COLORS.secondary,
            padding: SPACING.md,
            borderRadius: BORDER_RADIUS.lg,
          }}
        >
          <Text style={{ color: COLORS.white, fontSize: FONT_SIZES.sm, marginBottom: SPACING.xs }}>À venir</Text>
          <Text style={{ color: COLORS.white, fontSize: FONT_SIZES.h2, fontWeight: "700" }}>
            {stats.upcomingSessions}
          </Text>
        </View>

        <View
          style={{
            flex: 1,
            minWidth: "45%",
            backgroundColor: COLORS.success,
            padding: SPACING.md,
            borderRadius: BORDER_RADIUS.lg,
          }}
        >
          <Text style={{ color: COLORS.white, fontSize: FONT_SIZES.sm, marginBottom: SPACING.xs }}>Terminées</Text>
          <Text style={{ color: COLORS.white, fontSize: FONT_SIZES.h2, fontWeight: "700" }}>
            {stats.completedSessions}
          </Text>
        </View>

        <View
          style={{
            flex: 1,
            minWidth: "45%",
            backgroundColor: COLORS.accent,
            padding: SPACING.md,
            borderRadius: BORDER_RADIUS.lg,
          }}
        >
          <Text style={{ color: COLORS.white, fontSize: FONT_SIZES.sm, marginBottom: SPACING.xs }}>Revenus totaux</Text>
          <Text style={{ color: COLORS.white, fontSize: FONT_SIZES.h2, fontWeight: "700" }}>
            {formatCurrency(stats.totalEarnings)}
          </Text>
        </View>
      </View>

      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: SPACING.md,
        }}
      >
        <Text style={{ fontSize: FONT_SIZES.lg, fontWeight: "700", color: COLORS.text }}>Prochaines sessions</Text>
        <TouchableOpacity onPress={() => router.push("/(app)/sessions")}>
          <Text style={{ color: COLORS.primary, fontWeight: "600" }}>Voir tout</Text>
        </TouchableOpacity>
      </View>

      {sessions.length > 0 ? (
        <FlatList
          scrollEnabled={false}
          data={sessions}
          keyExtractor={(item: any) => item.id.toString()}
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
                <Text style={{ fontWeight: "600", color: COLORS.text, fontSize: FONT_SIZES.md, flex: 1 }}>
                  {item.title}
                </Text>
                <Text style={{ color: COLORS.success, fontWeight: "600" }}>
                  {formatCurrency(Number.parseFloat(item.total_cost))}
                </Text>
              </View>
              <Text style={{ color: COLORS.textSecondary, fontSize: FONT_SIZES.sm, marginBottom: SPACING.sm }}>
                {formatDateTime(item.scheduled_at)} • {item.duration_minutes} min
              </Text>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons name="person" size={16} color={COLORS.textLight} />
                <Text style={{ color: COLORS.textLight, fontSize: FONT_SIZES.sm, marginLeft: SPACING.xs }}>
                  {item.student_name}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />
      ) : (
        <View
          style={{
            alignItems: "center",
            paddingVertical: SPACING.xl,
            backgroundColor: COLORS.surface,
            borderRadius: BORDER_RADIUS.lg,
          }}
        >
          <Ionicons name="calendar-outline" size={48} color={COLORS.textLight} />
          <Text style={{ color: COLORS.textSecondary, fontSize: FONT_SIZES.md, marginTop: SPACING.md }}>
            Aucune session à venir
          </Text>
        </View>
      )}
    </ScrollView>
  )
}

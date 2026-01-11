"use client"

import { useEffect, useState } from "react"
import { View, Text, FlatList, TouchableOpacity, TextInput, ActivityIndicator, RefreshControl } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { router } from "expo-router"
import ApiService from "@services/api"
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES } from "@constants"

export default function ExploreScreen() {
  const [tutors, setTutors] = useState([])
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  const loadTutors = async () => {
    try {
      setLoading(true)
      const data = await ApiService.getTutors(searchQuery)
      setTutors(data)
    } catch (error) {
      console.error("Error loading tutors:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTutors()
  }, [searchQuery])

  const onRefresh = async () => {
    setRefreshing(true)
    await loadTutors()
    setRefreshing(false)
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <View style={{ paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: COLORS.surface,
            borderRadius: BORDER_RADIUS.lg,
            paddingHorizontal: SPACING.md,
            borderWidth: 1,
            borderColor: COLORS.border,
          }}
        >
          <Ionicons name="search" size={20} color={COLORS.textLight} />
          <TextInput
            style={{
              flex: 1,
              marginLeft: SPACING.md,
              paddingVertical: SPACING.md,
              fontSize: FONT_SIZES.md,
              color: COLORS.text,
            }}
            placeholder="Rechercher par matière..."
            placeholderTextColor={COLORS.textLight}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {loading && !refreshing ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator color={COLORS.primary} size="large" />
        </View>
      ) : (
        <FlatList
          data={tutors}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => router.push(`/(app)/tutor-profile?id=${item.id}`)}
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
              <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: SPACING.sm }}>
                <Text style={{ fontSize: FONT_SIZES.lg, fontWeight: "600", color: COLORS.text }}>
                  {item.first_name} {item.last_name}
                </Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: SPACING.xs }}>
                  <Ionicons name="star" size={16} color={COLORS.accent} />
                  <Text style={{ color: COLORS.text, fontWeight: "600" }}>{item.average_rating.toFixed(1)}</Text>
                </View>
              </View>

              {item.bio && (
                <Text
                  style={{
                    color: COLORS.textSecondary,
                    fontSize: FONT_SIZES.sm,
                    marginBottom: SPACING.sm,
                  }}
                  numberOfLines={2}
                >
                  {item.bio}
                </Text>
              )}

              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={{ color: COLORS.success, fontWeight: "600" }}>{item.hourly_rate}/heure</Text>
                <Text style={{ color: COLORS.textLight, fontSize: FONT_SIZES.sm }}>{item.total_sessions} sessions</Text>
              </View>
            </TouchableOpacity>
          )}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingVertical: SPACING.xxxl }}>
              <Text style={{ color: COLORS.textSecondary, fontSize: FONT_SIZES.md }}>Aucun tuteur trouvé</Text>
            </View>
          }
        />
      )}
    </View>
  )
}

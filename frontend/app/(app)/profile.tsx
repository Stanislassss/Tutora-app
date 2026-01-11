import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Image } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { router } from "expo-router"
import { useAuthStore } from "@store/authStore"
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES } from "@constants"
import Toast from "react-native-toast-message"

export default function ProfileScreen() {
  const { user, logout, isLoading } = useAuthStore()

  const handleLogout = async () => {
    try {
      await logout()
      router.replace("/")
      Toast.show({
        type: "success",
        text1: "Succès",
        text2: "Vous avez été déconnecté",
      })
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Erreur",
        text2: error.message || "Déconnexion échouée",
      })
    }
  }

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator color={COLORS.primary} size="large" />
      </View>
    )
  }

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: SPACING.lg, paddingVertical: SPACING.lg }}>
      {/* Profile Header */}
      <View
        style={{
          alignItems: "center",
          marginBottom: SPACING.xxl,
          paddingTop: SPACING.lg,
        }}
      >
        <View
          style={{
            width: 100,
            height: 100,
            borderRadius: 50,
            backgroundColor: COLORS.primaryLight,
            justifyContent: "center",
            alignItems: "center",
            marginBottom: SPACING.lg,
          }}
        >
          {user?.profile_picture ? (
            <Image source={{ uri: user.profile_picture }} style={{ width: "100%", height: "100%", borderRadius: 50 }} />
          ) : (
            <Ionicons name="person" size={50} color={COLORS.primary} />
          )}
        </View>

        <Text style={{ fontSize: FONT_SIZES.h3, fontWeight: "700", color: COLORS.text }}>
          {user?.first_name} {user?.last_name}
        </Text>
        <Text style={{ fontSize: FONT_SIZES.md, color: COLORS.textSecondary }}>{user?.email}</Text>
        <View
          style={{
            marginTop: SPACING.md,
            backgroundColor: user?.user_type === "tutor" ? COLORS.accent + "20" : COLORS.primaryLight,
            paddingHorizontal: SPACING.md,
            paddingVertical: SPACING.xs,
            borderRadius: BORDER_RADIUS.full,
          }}
        >
          <Text
            style={{
              color: user?.user_type === "tutor" ? COLORS.accent : COLORS.primary,
              fontWeight: "600",
              fontSize: FONT_SIZES.sm,
            }}
          >
            {user?.user_type === "tutor" ? "TUTEUR" : "APPRENANT"}
          </Text>
        </View>
      </View>

      {/* User Info */}
      <View style={{ marginBottom: SPACING.xl }}>
        <Text style={{ fontSize: FONT_SIZES.lg, fontWeight: "700", color: COLORS.text, marginBottom: SPACING.md }}>
          Informations du profil
        </Text>

        {user?.bio && (
          <View style={{ marginBottom: SPACING.lg }}>
            <Text style={{ color: COLORS.textSecondary, fontSize: FONT_SIZES.sm, marginBottom: SPACING.sm }}>Bio</Text>
            <Text style={{ color: COLORS.text, fontSize: FONT_SIZES.md }}>{user.bio}</Text>
          </View>
        )}

        {user?.user_type === "tutor" && (
          <>
            {user?.specializations && (
              <View style={{ marginBottom: SPACING.lg }}>
                <Text style={{ color: COLORS.textSecondary, fontSize: FONT_SIZES.sm, marginBottom: SPACING.sm }}>
                  Spécialisations
                </Text>
                <Text style={{ color: COLORS.text, fontSize: FONT_SIZES.md }}>{user.specializations}</Text>
              </View>
            )}

            {user?.hourly_rate && (
              <View style={{ marginBottom: SPACING.lg }}>
                <Text style={{ color: COLORS.textSecondary, fontSize: FONT_SIZES.sm, marginBottom: SPACING.sm }}>
                  Tarif horaire
                </Text>
                <Text style={{ color: COLORS.success, fontSize: FONT_SIZES.lg, fontWeight: "600" }}>
                  {user.hourly_rate} {user.currency || "XAF"}/heure
                </Text>
              </View>
            )}

            <View style={{ marginBottom: SPACING.lg }}>
              <Text style={{ color: COLORS.textSecondary, fontSize: FONT_SIZES.sm, marginBottom: SPACING.sm }}>
                Évaluation
              </Text>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View style={{ flexDirection: "row" }}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Ionicons
                      key={i}
                      name={i <= Math.round(user.rating || 0) ? "star" : "star-outline"}
                      size={20}
                      color={COLORS.accent}
                    />
                  ))}
                </View>
                <Text style={{ marginLeft: SPACING.md, color: COLORS.text, fontWeight: "600" }}>
                  {user?.rating?.toFixed(1) || "0.0"}
                </Text>
              </View>
            </View>

            <View style={{ marginBottom: SPACING.lg }}>
              <Text style={{ color: COLORS.textSecondary, fontSize: FONT_SIZES.sm, marginBottom: SPACING.sm }}>
                Nombre de sessions
              </Text>
              <Text style={{ color: COLORS.text, fontSize: FONT_SIZES.lg, fontWeight: "600" }}>
                {user.total_sessions || 0}
              </Text>
            </View>
          </>
        )}
      </View>

      {/* Settings Links */}
      <View style={{ marginBottom: SPACING.xl }}>
        {user?.user_type === "tutor" && (
          <TouchableOpacity
            onPress={() => router.push("/(app)/tutor-dashboard")}
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              paddingVertical: SPACING.md,
              borderBottomWidth: 1,
              borderBottomColor: COLORS.border,
            }}
          >
            <Text style={{ color: COLORS.text, fontSize: FONT_SIZES.md }}>Tableau de bord tuteur</Text>
            <Ionicons name="chevron-forward" size={24} color={COLORS.textLight} />
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingVertical: SPACING.md,
            borderBottomWidth: 1,
            borderBottomColor: COLORS.border,
          }}
        >
          <Text style={{ color: COLORS.text, fontSize: FONT_SIZES.md }}>Modifier le profil</Text>
          <Ionicons name="chevron-forward" size={24} color={COLORS.textLight} />
        </TouchableOpacity>
      </View>

      {/* Logout Button */}
      <TouchableOpacity
        onPress={handleLogout}
        disabled={isLoading}
        style={{
          backgroundColor: COLORS.error,
          paddingVertical: SPACING.md,
          borderRadius: BORDER_RADIUS.md,
          alignItems: "center",
          flexDirection: "row",
          justifyContent: "center",
          gap: SPACING.sm,
        }}
      >
        <Ionicons name="log-out-outline" size={20} color={COLORS.white} />
        <Text
          style={{
            color: COLORS.white,
            fontSize: FONT_SIZES.lg,
            fontWeight: "600",
          }}
        >
          Se déconnecter
        </Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

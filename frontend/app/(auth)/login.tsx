"use client"

import { useState } from "react"
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native"
import { router } from "expo-router"
import { useAuthStore } from "@store/authStore"
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES } from "@constants"
import Toast from "react-native-toast-message"

export default function LoginScreen() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const { login, isLoading, error, clearError } = useAuthStore()

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Toast.show({
        type: "error",
        text1: "Erreur",
        text2: "Veuillez remplir tous les champs",
      })
      return
    }

    try {
      await login(email, password)
      Toast.show({
        type: "success",
        text1: "Succès",
        text2: "Connexion réussie",
      })
      router.replace("/(app)")
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Erreur",
        text2: error.message || "Connexion échouée",
      })
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={{ flex: 1, justifyContent: "center", paddingHorizontal: SPACING.lg }}>
          {/* Header */}
          <View style={{ marginBottom: SPACING.xxl }}>
            <Text
              style={{
                fontSize: FONT_SIZES.h2,
                fontWeight: "700",
                color: COLORS.text,
                marginBottom: SPACING.md,
              }}
            >
              Connexion
            </Text>
            <Text
              style={{
                fontSize: FONT_SIZES.md,
                color: COLORS.textSecondary,
              }}
            >
              Connectez-vous pour continuer
            </Text>
          </View>

          {/* Email Input */}
          <View style={{ marginBottom: SPACING.lg }}>
            <Text
              style={{
                fontSize: FONT_SIZES.md,
                fontWeight: "600",
                color: COLORS.text,
                marginBottom: SPACING.sm,
              }}
            >
              Email
            </Text>
            <TextInput
              style={{
                borderWidth: 1,
                borderColor: COLORS.border,
                borderRadius: BORDER_RADIUS.md,
                paddingHorizontal: SPACING.md,
                paddingVertical: SPACING.md,
                fontSize: FONT_SIZES.md,
                color: COLORS.text,
              }}
              placeholder="Entrez votre email"
              placeholderTextColor={COLORS.textLight}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!isLoading}
            />
          </View>

          {/* Password Input */}
          <View style={{ marginBottom: SPACING.xl }}>
            <Text
              style={{
                fontSize: FONT_SIZES.md,
                fontWeight: "600",
                color: COLORS.text,
                marginBottom: SPACING.sm,
              }}
            >
              Mot de passe
            </Text>
            <TextInput
              style={{
                borderWidth: 1,
                borderColor: COLORS.border,
                borderRadius: BORDER_RADIUS.md,
                paddingHorizontal: SPACING.md,
                paddingVertical: SPACING.md,
                fontSize: FONT_SIZES.md,
                color: COLORS.text,
              }}
              placeholder="Entrez votre mot de passe"
              placeholderTextColor={COLORS.textLight}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              editable={!isLoading}
            />
          </View>

          {/* Login Button */}
          <TouchableOpacity
            onPress={handleLogin}
            disabled={isLoading}
            style={{
              backgroundColor: COLORS.primary,
              paddingVertical: SPACING.md,
              borderRadius: BORDER_RADIUS.md,
              alignItems: "center",
              marginBottom: SPACING.lg,
            }}
          >
            {isLoading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text
                style={{
                  color: COLORS.white,
                  fontSize: FONT_SIZES.lg,
                  fontWeight: "600",
                }}
              >
                Se connecter
              </Text>
            )}
          </TouchableOpacity>

          {/* Register Link */}
          <View style={{ flexDirection: "row", justifyContent: "center" }}>
            <Text style={{ color: COLORS.textSecondary, fontSize: FONT_SIZES.md }}>Pas de compte? </Text>
            <TouchableOpacity onPress={() => router.replace("/(auth)/register")}>
              <Text
                style={{
                  color: COLORS.primary,
                  fontSize: FONT_SIZES.md,
                  fontWeight: "600",
                }}
              >
                S'inscrire
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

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
import { Picker } from "@react-native-picker/picker"
import { router } from "expo-router"
import { useAuthStore } from "@store/authStore"
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES } from "@constants"
import Toast from "react-native-toast-message"

export default function RegisterScreen() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    password_confirm: "",
    first_name: "",
    last_name: "",
    user_type: "student",
    phone_number: "",
    hourly_rate: "",
    currency: "XAF",
  })

  const { register, isLoading } = useAuthStore()

  const handleRegister = async () => {
    const { email, password, password_confirm, first_name, last_name, user_type, hourly_rate } = formData

    if (!email.trim() || !password.trim() || !first_name.trim() || !last_name.trim()) {
      Toast.show({
        type: "error",
        text1: "Erreur",
        text2: "Veuillez remplir tous les champs obligatoires",
      })
      return
    }

    if (user_type === "tutor" && (!hourly_rate || Number.parseFloat(hourly_rate) <= 0)) {
      Toast.show({
        type: "error",
        text1: "Erreur",
        text2: "Veuillez entrer un tarif horaire valide",
      })
      return
    }

    if (password !== password_confirm) {
      Toast.show({
        type: "error",
        text1: "Erreur",
        text2: "Les mots de passe ne correspondent pas",
      })
      return
    }

    if (password.length < 8) {
      Toast.show({
        type: "error",
        text1: "Erreur",
        text2: "Le mot de passe doit contenir au moins 8 caractères",
      })
      return
    }

    try {
      await register(formData)
      Toast.show({
        type: "success",
        text1: "Succès",
        text2: "Compte créé avec succès",
      })
      router.replace("/(auth)/login")
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Erreur",
        text2: error.message || "Inscription échouée",
      })
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View
          style={{ flexGrow: 1, justifyContent: "center", paddingHorizontal: SPACING.lg, paddingVertical: SPACING.xl }}
        >
          <View style={{ marginBottom: SPACING.xl }}>
            <Text
              style={{
                fontSize: FONT_SIZES.h2,
                fontWeight: "700",
                color: COLORS.text,
                marginBottom: SPACING.md,
              }}
            >
              Créer un compte
            </Text>
            <Text
              style={{
                fontSize: FONT_SIZES.md,
                color: COLORS.textSecondary,
              }}
            >
              Rejoignez-nous et commencez à apprendre
            </Text>
          </View>

          <View style={{ marginBottom: SPACING.lg }}>
            <Text
              style={{
                fontSize: FONT_SIZES.md,
                fontWeight: "600",
                color: COLORS.text,
                marginBottom: SPACING.sm,
              }}
            >
              Prénom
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
              placeholder="Entrez votre prénom"
              placeholderTextColor={COLORS.textLight}
              value={formData.first_name}
              onChangeText={(text) => setFormData({ ...formData, first_name: text })}
              editable={!isLoading}
            />
          </View>

          <View style={{ marginBottom: SPACING.lg }}>
            <Text
              style={{
                fontSize: FONT_SIZES.md,
                fontWeight: "600",
                color: COLORS.text,
                marginBottom: SPACING.sm,
              }}
            >
              Nom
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
              placeholder="Entrez votre nom"
              placeholderTextColor={COLORS.textLight}
              value={formData.last_name}
              onChangeText={(text) => setFormData({ ...formData, last_name: text })}
              editable={!isLoading}
            />
          </View>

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
              value={formData.email}
              onChangeText={(text) => setFormData({ ...formData, email: text })}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!isLoading}
            />
          </View>

          <View style={{ marginBottom: SPACING.lg }}>
            <Text
              style={{
                fontSize: FONT_SIZES.md,
                fontWeight: "600",
                color: COLORS.text,
                marginBottom: SPACING.sm,
              }}
            >
              Je suis un
            </Text>
            <View
              style={{ borderWidth: 1, borderColor: COLORS.border, borderRadius: BORDER_RADIUS.md, overflow: "hidden" }}
            >
              <Picker
                selectedValue={formData.user_type}
                onValueChange={(itemValue) => setFormData({ ...formData, user_type: itemValue })}
                enabled={!isLoading}
                style={{ color: COLORS.text }}
              >
                <Picker.Item label="Apprenant" value="student" />
                <Picker.Item label="Tuteur" value="tutor" />
              </Picker>
            </View>
          </View>

          {formData.user_type === "tutor" && (
            <>
              <View style={{ marginBottom: SPACING.lg }}>
                <Text
                  style={{
                    fontSize: FONT_SIZES.md,
                    fontWeight: "600",
                    color: COLORS.text,
                    marginBottom: SPACING.sm,
                  }}
                >
                  Tarif horaire <Text style={{ color: COLORS.error }}>*</Text>
                </Text>
                <View style={{ flexDirection: "row", gap: SPACING.md }}>
                  <TextInput
                    style={{
                      flex: 2,
                      borderWidth: 1,
                      borderColor: COLORS.border,
                      borderRadius: BORDER_RADIUS.md,
                      paddingHorizontal: SPACING.md,
                      paddingVertical: SPACING.md,
                      fontSize: FONT_SIZES.md,
                      color: COLORS.text,
                    }}
                    placeholder="Montant"
                    placeholderTextColor={COLORS.textLight}
                    value={formData.hourly_rate}
                    onChangeText={(text) => setFormData({ ...formData, hourly_rate: text })}
                    keyboardType="numeric"
                    editable={!isLoading}
                  />
                  <View
                    style={{
                      flex: 1,
                      borderWidth: 1,
                      borderColor: COLORS.border,
                      borderRadius: BORDER_RADIUS.md,
                      overflow: "hidden",
                    }}
                  >
                    <Picker
                      selectedValue={formData.currency}
                      onValueChange={(itemValue) => setFormData({ ...formData, currency: itemValue })}
                      enabled={!isLoading}
                      style={{ color: COLORS.text }}
                    >
                      <Picker.Item label="XAF" value="XAF" />
                      <Picker.Item label="USD" value="USD" />
                    </Picker>
                  </View>
                </View>
                <Text style={{ color: COLORS.textLight, fontSize: FONT_SIZES.sm, marginTop: SPACING.xs }}>
                  Prix par heure de cours
                </Text>
              </View>

              <View style={{ marginBottom: SPACING.lg }}>
                <Text
                  style={{
                    fontSize: FONT_SIZES.md,
                    fontWeight: "600",
                    color: COLORS.text,
                    marginBottom: SPACING.sm,
                  }}
                >
                  Numéro de téléphone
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
                  placeholder="Entrez votre numéro"
                  placeholderTextColor={COLORS.textLight}
                  value={formData.phone_number}
                  onChangeText={(text) => setFormData({ ...formData, phone_number: text })}
                  keyboardType="phone-pad"
                  editable={!isLoading}
                />
              </View>
            </>
          )}

          <View style={{ marginBottom: SPACING.lg }}>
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
              placeholder="Entrez le mot de passe (min. 8 caractères)"
              placeholderTextColor={COLORS.textLight}
              value={formData.password}
              onChangeText={(text) => setFormData({ ...formData, password: text })}
              secureTextEntry
              editable={!isLoading}
            />
          </View>

          <View style={{ marginBottom: SPACING.xl }}>
            <Text
              style={{
                fontSize: FONT_SIZES.md,
                fontWeight: "600",
                color: COLORS.text,
                marginBottom: SPACING.sm,
              }}
            >
              Confirmer le mot de passe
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
              placeholder="Confirmez le mot de passe"
              placeholderTextColor={COLORS.textLight}
              value={formData.password_confirm}
              onChangeText={(text) => setFormData({ ...formData, password_confirm: text })}
              secureTextEntry
              editable={!isLoading}
            />
          </View>

          <TouchableOpacity
            onPress={handleRegister}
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
                Créer un compte
              </Text>
            )}
          </TouchableOpacity>

          <View style={{ flexDirection: "row", justifyContent: "center" }}>
            <Text style={{ color: COLORS.textSecondary, fontSize: FONT_SIZES.md }}>Vous avez déjà un compte? </Text>
            <TouchableOpacity onPress={() => router.replace("/(auth)/login")}>
              <Text
                style={{
                  color: COLORS.primary,
                  fontSize: FONT_SIZES.md,
                  fontWeight: "600",
                }}
              >
                Se connecter
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

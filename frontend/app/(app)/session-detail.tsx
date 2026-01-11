"use client"

import { useEffect, useState } from "react"
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput,
  Modal,
  FlatList,
  Linking,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useLocalSearchParams } from "expo-router"
import { useAuth } from "@hooks/useAuth"
import ApiService from "@services/api"
import { formatDateTime, formatCurrency } from "@utils/formatters"
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES } from "@constants"
import Toast from "react-native-toast-message"

export default function SessionDetailScreen() {
  const { id } = useLocalSearchParams()
  const { user } = useAuth()
  const [session, setSession] = useState<any>(null)
  const [materials, setMaterials] = useState([])
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [uploadForm, setUploadForm] = useState({
    title: "",
    material_type: "document",
    description: "",
    url: "",
  })

  const loadSessionDetail = async () => {
    try {
      setLoading(true)
      const data = await ApiService.getSessionDetail(Number(id))
      setSession(data)
      setMaterials(data.materials || [])
    } catch (error) {
      console.error("Error loading session:", error)
      Toast.show({
        type: "error",
        text1: "Erreur",
        text2: "Impossible de charger les détails de la session",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (id) {
      loadSessionDetail()
    }
  }, [id])

  const handleCancelSession = () => {
    Alert.alert("Annuler la session", "Êtes-vous sûr de vouloir annuler cette session?", [
      { text: "Non", style: "cancel" },
      {
        text: "Oui",
        style: "destructive",
        onPress: async () => {
          try {
            await ApiService.cancelSession(Number(id))
            Toast.show({
              type: "success",
              text1: "Succès",
              text2: "Session annulée",
            })
            loadSessionDetail()
          } catch (error) {
            Toast.show({
              type: "error",
              text1: "Erreur",
              text2: "Impossible d'annuler la session",
            })
          }
        },
      },
    ])
  }

  const handleCompleteSession = async () => {
    try {
      await ApiService.completeSession(Number(id))
      Toast.show({
        type: "success",
        text1: "Succès",
        text2: "Session terminée",
      })
      loadSessionDetail()
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Erreur",
        text2: "Impossible de terminer la session",
      })
    }
  }

  const handleStartSession = async () => {
    try {
      await ApiService.startSession(Number(id))
      Toast.show({
        type: "success",
        text1: "Succès",
        text2: "Session démarrée",
      })
      loadSessionDetail()
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Erreur",
        text2: "Impossible de démarrer la session",
      })
    }
  }

  const handleUploadMaterial = async () => {
    if (!uploadForm.title.trim()) {
      Toast.show({
        type: "error",
        text1: "Erreur",
        text2: "Veuillez entrer un titre",
      })
      return
    }

    if (!uploadForm.url.trim()) {
      Toast.show({
        type: "error",
        text1: "Erreur",
        text2: "Veuillez entrer une URL pour la ressource",
      })
      return
    }

    try {
      setUploading(true)

      const payload = {
        session: Number(id),
        title: uploadForm.title,
        material_type: uploadForm.material_type,
        description: uploadForm.description,
        url: uploadForm.url,
      }

      await ApiService.uploadStudyMaterial(payload)
      Toast.show({
        type: "success",
        text1: "Succès",
        text2: "Ressource ajoutée",
      })
      setShowUploadModal(false)
      setUploadForm({ title: "", material_type: "document", description: "", url: "" })
      loadSessionDetail()
    } catch (error) {
      console.error("Error uploading material:", error)
      Toast.show({
        type: "error",
        text1: "Erreur",
        text2: "Impossible d'ajouter la ressource",
      })
    } finally {
      setUploading(false)
    }
  }

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator color={COLORS.primary} size="large" />
      </View>
    )
  }

  if (!session) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text style={{ color: COLORS.textSecondary }}>Session introuvable</Text>
      </View>
    )
  }

  const isTutor = user?.user_type === "tutor"

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: SPACING.lg, paddingVertical: SPACING.lg }}>
      <View
        style={{
          backgroundColor: COLORS.surface,
          borderRadius: BORDER_RADIUS.lg,
          padding: SPACING.lg,
          marginBottom: SPACING.lg,
        }}
      >
        <Text style={{ fontSize: FONT_SIZES.h3, fontWeight: "700", color: COLORS.text, marginBottom: SPACING.md }}>
          {session.title}
        </Text>

        <View style={{ marginBottom: SPACING.md }}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: SPACING.sm }}>
            <Ionicons name="calendar" size={20} color={COLORS.primary} />
            <Text style={{ color: COLORS.text, fontSize: FONT_SIZES.md, marginLeft: SPACING.sm }}>
              {formatDateTime(session.scheduled_at)}
            </Text>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: SPACING.sm }}>
            <Ionicons name="time" size={20} color={COLORS.primary} />
            <Text style={{ color: COLORS.text, fontSize: FONT_SIZES.md, marginLeft: SPACING.sm }}>
              {session.duration_minutes} minutes
            </Text>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: SPACING.sm }}>
            <Ionicons name="person" size={20} color={COLORS.primary} />
            <Text style={{ color: COLORS.text, fontSize: FONT_SIZES.md, marginLeft: SPACING.sm }}>
              {isTutor ? session.student_name : session.tutor_name}
            </Text>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: SPACING.sm }}>
            <Ionicons name="book" size={20} color={COLORS.primary} />
            <Text style={{ color: COLORS.text, fontSize: FONT_SIZES.md, marginLeft: SPACING.sm }}>
              {session.subject_name}
            </Text>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Ionicons name="cash" size={20} color={COLORS.success} />
            <Text style={{ color: COLORS.success, fontSize: FONT_SIZES.lg, fontWeight: "600", marginLeft: SPACING.sm }}>
              {formatCurrency(Number.parseFloat(session.total_cost))}
            </Text>
          </View>
        </View>

        {session.description && (
          <View
            style={{
              marginTop: SPACING.md,
              padding: SPACING.md,
              backgroundColor: COLORS.background,
              borderRadius: BORDER_RADIUS.md,
            }}
          >
            <Text
              style={{
                color: COLORS.textSecondary,
                fontSize: FONT_SIZES.sm,
                fontWeight: "600",
                marginBottom: SPACING.xs,
              }}
            >
              Description
            </Text>
            <Text style={{ color: COLORS.text, fontSize: FONT_SIZES.md }}>{session.description}</Text>
          </View>
        )}

        <View
          style={{
            marginTop: SPACING.lg,
            paddingTop: SPACING.lg,
            borderTopWidth: 1,
            borderTopColor: COLORS.border,
          }}
        >
          <View
            style={{
              backgroundColor: session.status === "scheduled" ? COLORS.primaryLight : COLORS.success,
              paddingHorizontal: SPACING.md,
              paddingVertical: SPACING.sm,
              borderRadius: BORDER_RADIUS.md,
              alignSelf: "flex-start",
            }}
          >
            <Text
              style={{
                color: session.status === "scheduled" ? COLORS.primary : COLORS.white,
                fontSize: FONT_SIZES.sm,
                fontWeight: "600",
              }}
            >
              {session.status === "scheduled"
                ? "Planifiée"
                : session.status === "ongoing"
                  ? "En cours"
                  : session.status === "completed"
                    ? "Terminée"
                    : "Annulée"}
            </Text>
          </View>
        </View>
      </View>

      {session.status === "scheduled" && (
        <View style={{ flexDirection: "row", gap: SPACING.md, marginBottom: SPACING.lg }}>
          {isTutor && (
            <TouchableOpacity
              onPress={handleStartSession}
              style={{
                flex: 1,
                backgroundColor: COLORS.success,
                paddingVertical: SPACING.md,
                borderRadius: BORDER_RADIUS.md,
                alignItems: "center",
              }}
            >
              <Text style={{ color: COLORS.white, fontWeight: "600", fontSize: FONT_SIZES.md }}>Démarrer</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={handleCancelSession}
            style={{
              flex: 1,
              backgroundColor: COLORS.error,
              paddingVertical: SPACING.md,
              borderRadius: BORDER_RADIUS.md,
              alignItems: "center",
            }}
          >
            <Text style={{ color: COLORS.white, fontWeight: "600", fontSize: FONT_SIZES.md }}>Annuler</Text>
          </TouchableOpacity>
        </View>
      )}

      {session.status === "ongoing" && (
        <TouchableOpacity
          onPress={handleCompleteSession}
          style={{
            backgroundColor: COLORS.success,
            paddingVertical: SPACING.md,
            borderRadius: BORDER_RADIUS.md,
            alignItems: "center",
            marginBottom: SPACING.lg,
          }}
        >
          <Text style={{ color: COLORS.white, fontWeight: "600", fontSize: FONT_SIZES.md }}>Terminer la session</Text>
        </TouchableOpacity>
      )}

      <View style={{ marginBottom: SPACING.lg }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: SPACING.md,
          }}
        >
          <Text style={{ fontSize: FONT_SIZES.lg, fontWeight: "700", color: COLORS.text }}>
            Ressources pédagogiques
          </Text>
          {isTutor && (
            <TouchableOpacity onPress={() => setShowUploadModal(true)}>
              <Ionicons name="add-circle" size={32} color={COLORS.primary} />
            </TouchableOpacity>
          )}
        </View>

        {materials.length > 0 ? (
          <FlatList
            scrollEnabled={false}
            data={materials}
            keyExtractor={(item: any) => item.id.toString()}
            renderItem={({ item }) => (
              <View
                style={{
                  backgroundColor: COLORS.surface,
                  borderRadius: BORDER_RADIUS.md,
                  padding: SPACING.md,
                  marginBottom: SPACING.sm,
                  borderLeftWidth: 4,
                  borderLeftColor: COLORS.accent,
                }}
              >
                <Text
                  style={{ fontWeight: "600", color: COLORS.text, fontSize: FONT_SIZES.md, marginBottom: SPACING.xs }}
                >
                  {item.title}
                </Text>
                {item.description && (
                  <Text style={{ color: COLORS.textSecondary, fontSize: FONT_SIZES.sm, marginBottom: SPACING.xs }}>
                    {item.description}
                  </Text>
                )}
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <Text style={{ color: COLORS.textLight, fontSize: FONT_SIZES.sm }}>Type: {item.material_type}</Text>
                  {item.url && (
                    <TouchableOpacity onPress={() => Linking.openURL(item.url)}>
                      <Ionicons name="open-outline" size={20} color={COLORS.primary} />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            )}
          />
        ) : (
          <View
            style={{
              alignItems: "center",
              paddingVertical: SPACING.xl,
              backgroundColor: COLORS.surface,
              borderRadius: BORDER_RADIUS.md,
            }}
          >
            <Ionicons name="document-text-outline" size={48} color={COLORS.textLight} />
            <Text style={{ color: COLORS.textSecondary, fontSize: FONT_SIZES.md, marginTop: SPACING.md }}>
              Aucune ressource
            </Text>
          </View>
        )}
      </View>

      <Modal
        visible={showUploadModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowUploadModal(false)}
      >
        <View style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.5)" }}>
          <View
            style={{
              backgroundColor: COLORS.background,
              borderTopLeftRadius: BORDER_RADIUS.xl,
              borderTopRightRadius: BORDER_RADIUS.xl,
              padding: SPACING.lg,
              maxHeight: "80%",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: SPACING.lg,
              }}
            >
              <Text style={{ fontSize: FONT_SIZES.lg, fontWeight: "700", color: COLORS.text }}>
                Ajouter une ressource
              </Text>
              <TouchableOpacity onPress={() => setShowUploadModal(false)}>
                <Ionicons name="close" size={28} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <ScrollView>
              <View style={{ marginBottom: SPACING.lg }}>
                <Text
                  style={{ fontSize: FONT_SIZES.md, fontWeight: "600", color: COLORS.text, marginBottom: SPACING.sm }}
                >
                  Titre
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
                  placeholder="Titre de la ressource"
                  placeholderTextColor={COLORS.textLight}
                  value={uploadForm.title}
                  onChangeText={(text) => setUploadForm({ ...uploadForm, title: text })}
                />
              </View>

              <View style={{ marginBottom: SPACING.lg }}>
                <Text
                  style={{ fontSize: FONT_SIZES.md, fontWeight: "600", color: COLORS.text, marginBottom: SPACING.sm }}
                >
                  Description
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
                    minHeight: 100,
                    textAlignVertical: "top",
                  }}
                  placeholder="Description de la ressource"
                  placeholderTextColor={COLORS.textLight}
                  value={uploadForm.description}
                  onChangeText={(text) => setUploadForm({ ...uploadForm, description: text })}
                  multiline
                />
              </View>

              <View style={{ marginBottom: SPACING.lg }}>
                <Text
                  style={{ fontSize: FONT_SIZES.md, fontWeight: "600", color: COLORS.text, marginBottom: SPACING.sm }}
                >
                  Lien URL (obligatoire)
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
                  placeholder="https://..."
                  placeholderTextColor={COLORS.textLight}
                  value={uploadForm.url}
                  onChangeText={(text) => setUploadForm({ ...uploadForm, url: text })}
                />
                <Text style={{ color: COLORS.textLight, fontSize: FONT_SIZES.sm, marginTop: SPACING.xs }}>
                  Entrez le lien vers votre document (Google Drive, Dropbox, etc.)
                </Text>
              </View>

              <TouchableOpacity
                onPress={handleUploadMaterial}
                disabled={uploading}
                style={{
                  backgroundColor: COLORS.primary,
                  paddingVertical: SPACING.md,
                  borderRadius: BORDER_RADIUS.md,
                  alignItems: "center",
                }}
              >
                {uploading ? (
                  <ActivityIndicator color={COLORS.white} />
                ) : (
                  <Text style={{ color: COLORS.white, fontWeight: "600", fontSize: FONT_SIZES.md }}>Ajouter</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  )
}

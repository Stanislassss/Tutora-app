"use client"

import { useEffect, useState } from "react"
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TextInput,
  Modal,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useAuth } from "@hooks/useAuth"
import api from "@services/api"
import { COLORS } from "@constants/colors"
import * as DocumentPicker from "expo-document-picker"

interface Material {
  id: number
  session: number
  title: string
  material_type: string
  description: string
  file: string | null
  url: string | null
  uploaded_by: number
  uploaded_by_name: string
  created_at: string
}

export default function ResourcesScreen() {
  const { user } = useAuth()
  const [materials, setMaterials] = useState<Material[]>([])
  const [loading, setLoading] = useState(true)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [selectedSession, setSelectedSession] = useState<number | null>(null)
  const [sessions, setSessions] = useState<any[]>([])

  const [uploadForm, setUploadForm] = useState({
    title: "",
    material_type: "document",
    description: "",
    url: "",
  })
  const [selectedFile, setSelectedFile] = useState<any>(null)

  useEffect(() => {
    loadMaterials()
    loadSessions()
  }, [])

  const loadMaterials = async () => {
    try {
      setLoading(true)
      const data = await api.getStudyMaterials()
      setMaterials(data)
    } catch (error) {
      console.error("Erreur chargement ressources:", error)
    } finally {
      setLoading(false)
    }
  }

  const loadSessions = async () => {
    try {
      const data = await api.getSessions()
      setSessions(data)
    } catch (error) {
      console.error("Erreur chargement sessions:", error)
    }
  }

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*",
        copyToCacheDirectory: true,
      })

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setSelectedFile(result.assets[0])
      }
    } catch (error) {
      console.error("Erreur sélection document:", error)
    }
  }

  const handleUpload = async () => {
    if (!uploadForm.title || !selectedSession) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs requis")
      return
    }

    try {
      const formData = new FormData()
      formData.append("session", selectedSession.toString())
      formData.append("title", uploadForm.title)
      formData.append("material_type", uploadForm.material_type)
      formData.append("description", uploadForm.description)

      if (uploadForm.material_type === "link" && uploadForm.url) {
        formData.append("url", uploadForm.url)
      } else if (selectedFile) {
        formData.append("file", {
          uri: selectedFile.uri,
          name: selectedFile.name,
          type: selectedFile.mimeType || "application/octet-stream",
        } as any)
      }

      await api.uploadStudyMaterial(formData)
      Alert.alert("Succès", "Ressource ajoutée avec succès")
      setShowUploadModal(false)
      resetUploadForm()
      loadMaterials()
    } catch (error: any) {
      Alert.alert("Erreur", error.message || "Échec de l'upload")
    }
  }

  const resetUploadForm = () => {
    setUploadForm({
      title: "",
      material_type: "document",
      description: "",
      url: "",
    })
    setSelectedFile(null)
    setSelectedSession(null)
  }

  const handleDelete = async (id: number) => {
    Alert.alert("Confirmation", "Voulez-vous vraiment supprimer cette ressource ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer",
        style: "destructive",
        onPress: async () => {
          try {
            await api.deleteStudyMaterial(id)
            Alert.alert("Succès", "Ressource supprimée")
            loadMaterials()
          } catch (error: any) {
            Alert.alert("Erreur", error.message)
          }
        },
      },
    ])
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "document":
        return "document-text"
      case "video":
        return "videocam"
      case "link":
        return "link"
      case "assignment":
        return "school"
      default:
        return "folder"
    }
  }

  const renderMaterial = ({ item }: { item: Material }) => (
    <View style={styles.materialCard}>
      <View style={styles.materialHeader}>
        <Ionicons name={getTypeIcon(item.material_type) as any} size={24} color={COLORS.primary} />
        <View style={styles.materialInfo}>
          <Text style={styles.materialTitle}>{item.title}</Text>
          <Text style={styles.materialMeta}>
            Par {item.uploaded_by_name} • {new Date(item.created_at).toLocaleDateString()}
          </Text>
        </View>
        {user?.id === item.uploaded_by && (
          <TouchableOpacity onPress={() => handleDelete(item.id)}>
            <Ionicons name="trash-outline" size={20} color={COLORS.error} />
          </TouchableOpacity>
        )}
      </View>
      {item.description && <Text style={styles.materialDescription}>{item.description}</Text>}
    </View>
  )

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Ressources Pédagogiques</Text>
        {user?.user_type === "tutor" && (
          <TouchableOpacity style={styles.addButton} onPress={() => setShowUploadModal(true)}>
            <Ionicons name="add-circle" size={24} color={COLORS.primary} />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={materials}
        renderItem={renderMaterial}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="folder-open-outline" size={64} color={COLORS.textLight} />
            <Text style={styles.emptyText}>Aucune ressource disponible</Text>
          </View>
        }
      />

      <Modal visible={showUploadModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Ajouter une Ressource</Text>
              <TouchableOpacity onPress={() => setShowUploadModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Titre"
              value={uploadForm.title}
              onChangeText={(text) => setUploadForm({ ...uploadForm, title: text })}
            />

            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Description"
              value={uploadForm.description}
              onChangeText={(text) => setUploadForm({ ...uploadForm, description: text })}
              multiline
              numberOfLines={3}
            />

            <View style={styles.pickerContainer}>
              <Text style={styles.label}>Session</Text>
              <FlatList
                data={sessions}
                horizontal
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[styles.sessionChip, selectedSession === item.id && styles.sessionChipActive]}
                    onPress={() => setSelectedSession(item.id)}
                  >
                    <Text style={[styles.sessionChipText, selectedSession === item.id && styles.sessionChipTextActive]}>
                      {item.title}
                    </Text>
                  </TouchableOpacity>
                )}
                keyExtractor={(item) => item.id.toString()}
              />
            </View>

            <View style={styles.pickerContainer}>
              <Text style={styles.label}>Type de ressource</Text>
              <View style={styles.typeButtons}>
                {["document", "video", "link", "assignment"].map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[styles.typeButton, uploadForm.material_type === type && styles.typeButtonActive]}
                    onPress={() => setUploadForm({ ...uploadForm, material_type: type })}
                  >
                    <Text
                      style={[styles.typeButtonText, uploadForm.material_type === type && styles.typeButtonTextActive]}
                    >
                      {type === "document"
                        ? "Document"
                        : type === "video"
                          ? "Vidéo"
                          : type === "link"
                            ? "Lien"
                            : "Devoir"}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {uploadForm.material_type === "link" ? (
              <TextInput
                style={styles.input}
                placeholder="URL de la ressource"
                value={uploadForm.url}
                onChangeText={(text) => setUploadForm({ ...uploadForm, url: text })}
              />
            ) : (
              <TouchableOpacity style={styles.fileButton} onPress={pickDocument}>
                <Ionicons name="cloud-upload-outline" size={24} color={COLORS.primary} />
                <Text style={styles.fileButtonText}>
                  {selectedFile ? selectedFile.name : "Sélectionner un fichier"}
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity style={styles.uploadButton} onPress={handleUpload}>
              <Text style={styles.uploadButtonText}>Ajouter la Ressource</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: COLORS.text,
  },
  addButton: {
    padding: 8,
  },
  list: {
    padding: 16,
  },
  materialCard: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  materialHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  materialInfo: {
    flex: 1,
    marginLeft: 12,
  },
  materialTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.text,
  },
  materialMeta: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 2,
  },
  materialDescription: {
    fontSize: 14,
    color: COLORS.text,
    marginTop: 8,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textLight,
    marginTop: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.text,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
    color: COLORS.text,
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  pickerContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 8,
  },
  sessionChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.border,
    marginRight: 8,
  },
  sessionChipActive: {
    backgroundColor: COLORS.primary,
  },
  sessionChipText: {
    color: COLORS.text,
    fontSize: 14,
  },
  sessionChipTextActive: {
    color: "#fff",
  },
  typeButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  typeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: COLORS.border,
  },
  typeButtonActive: {
    backgroundColor: COLORS.primary,
  },
  typeButtonText: {
    color: COLORS.text,
    fontSize: 14,
  },
  typeButtonTextActive: {
    color: "#fff",
  },
  fileButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderRadius: 8,
    borderStyle: "dashed",
    marginBottom: 16,
  },
  fileButtonText: {
    marginLeft: 8,
    color: COLORS.primary,
    fontSize: 16,
  },
  uploadButton: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  uploadButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
})

"use client"

import { useEffect, useState } from "react"
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Image, Modal, TextInput } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useLocalSearchParams, router } from "expo-router"
import ApiService from "@services/api"
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES } from "@constants"
import Toast from "react-native-toast-message"
import DateTimePicker from "@react-native-community/datetimepicker"

export default function TutorProfileScreen() {
  const { id } = useLocalSearchParams()
  const [tutor, setTutor] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [bookingForm, setBookingForm] = useState({
    title: "",
    description: "",
    scheduled_at: new Date(),
    duration_minutes: 60,
    subject: "",
  })
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [showTimePicker, setShowTimePicker] = useState(false)
  const [subjects, setSubjects] = useState([])

  const loadTutorProfile = async () => {
    try {
      setLoading(true)
      const response = await ApiService.api.get(`/users/${id}/`)
      setTutor(response.data)
    } catch (error) {
      console.error("Error loading tutor:", error)
      Toast.show({
        type: "error",
        text1: "Erreur",
        text2: "Impossible de charger le profil du tuteur",
      })
    } finally {
      setLoading(false)
    }
  }

  const loadSubjects = async () => {
    try {
      const data = await ApiService.getSubjects()
      setSubjects(data)
      if (data.length > 0) {
        setBookingForm((prev) => ({ ...prev, subject: data[0].id }))
      }
    } catch (error) {
      console.error("Error loading subjects:", error)
    }
  }

  useEffect(() => {
    if (id) {
      loadTutorProfile()
      loadSubjects()
    }
  }, [id])

  const handleBookSession = async () => {
    if (!bookingForm.title.trim() || !bookingForm.description.trim()) {
      Toast.show({
        type: "error",
        text1: "Erreur",
        text2: "Veuillez remplir tous les champs",
      })
      return
    }

    try {
      const sessionData = {
        tutor: id,
        subject: bookingForm.subject,
        title: bookingForm.title,
        description: bookingForm.description,
        scheduled_at: bookingForm.scheduled_at.toISOString(),
        duration_minutes: bookingForm.duration_minutes,
        rate: tutor.hourly_rate,
      }

      await ApiService.createSession(sessionData)
      Toast.show({
        type: "success",
        text1: "Succès",
        text2: "Session réservée avec succès",
      })
      setShowBookingModal(false)
      router.push("/(app)/sessions")
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Erreur",
        text2: "Impossible de réserver la session",
      })
    }
  }

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false)
    if (selectedDate) {
      setBookingForm({ ...bookingForm, scheduled_at: selectedDate })
    }
  }

  const handleTimeChange = (event: any, selectedTime?: Date) => {
    setShowTimePicker(false)
    if (selectedTime) {
      const newDate = new Date(bookingForm.scheduled_at)
      newDate.setHours(selectedTime.getHours())
      newDate.setMinutes(selectedTime.getMinutes())
      setBookingForm({ ...bookingForm, scheduled_at: newDate })
    }
  }

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator color={COLORS.primary} size="large" />
      </View>
    )
  }

  if (!tutor) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text style={{ color: COLORS.textSecondary }}>Tuteur introuvable</Text>
      </View>
    )
  }

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: SPACING.lg, paddingVertical: SPACING.lg }}>
      <View
        style={{
          alignItems: "center",
          marginBottom: SPACING.xl,
          paddingVertical: SPACING.lg,
        }}
      >
        <View
          style={{
            width: 120,
            height: 120,
            borderRadius: 60,
            backgroundColor: COLORS.primaryLight,
            justifyContent: "center",
            alignItems: "center",
            marginBottom: SPACING.lg,
          }}
        >
          {tutor.profile_picture ? (
            <Image
              source={{ uri: tutor.profile_picture }}
              style={{ width: "100%", height: "100%", borderRadius: 60 }}
            />
          ) : (
            <Ionicons name="person" size={60} color={COLORS.primary} />
          )}
        </View>

        <Text style={{ fontSize: FONT_SIZES.h2, fontWeight: "700", color: COLORS.text, marginBottom: SPACING.sm }}>
          {tutor.first_name} {tutor.last_name}
        </Text>

        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: SPACING.md }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <Ionicons
              key={i}
              name={i <= Math.round(tutor.average_rating || 0) ? "star" : "star-outline"}
              size={24}
              color={COLORS.accent}
            />
          ))}
          <Text style={{ marginLeft: SPACING.sm, color: COLORS.text, fontWeight: "600", fontSize: FONT_SIZES.md }}>
            {tutor.average_rating?.toFixed(1) || "0.0"} ({tutor.total_sessions || 0} sessions)
          </Text>
        </View>

        <Text style={{ color: COLORS.success, fontSize: FONT_SIZES.h3, fontWeight: "700" }}>
          {tutor.hourly_rate}$/heure
        </Text>
      </View>

      {tutor.bio && (
        <View
          style={{
            backgroundColor: COLORS.surface,
            borderRadius: BORDER_RADIUS.lg,
            padding: SPACING.lg,
            marginBottom: SPACING.lg,
          }}
        >
          <Text
            style={{
              fontSize: FONT_SIZES.lg,
              fontWeight: "700",
              color: COLORS.text,
              marginBottom: SPACING.md,
            }}
          >
            À propos
          </Text>
          <Text style={{ color: COLORS.text, fontSize: FONT_SIZES.md, lineHeight: 24 }}>{tutor.bio}</Text>
        </View>
      )}

      {tutor.qualifications && tutor.qualifications.length > 0 && (
        <View
          style={{
            backgroundColor: COLORS.surface,
            borderRadius: BORDER_RADIUS.lg,
            padding: SPACING.lg,
            marginBottom: SPACING.lg,
          }}
        >
          <Text
            style={{
              fontSize: FONT_SIZES.lg,
              fontWeight: "700",
              color: COLORS.text,
              marginBottom: SPACING.md,
            }}
          >
            Qualifications
          </Text>
          {tutor.qualifications.map((qual: any, index: number) => (
            <View
              key={index}
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: SPACING.sm,
              }}
            >
              <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
              <Text style={{ color: COLORS.text, fontSize: FONT_SIZES.md, marginLeft: SPACING.sm, flex: 1 }}>
                {qual.title} - {qual.institution}
              </Text>
            </View>
          ))}
        </View>
      )}

      {tutor.specializations && tutor.specializations.length > 0 && (
        <View
          style={{
            backgroundColor: COLORS.surface,
            borderRadius: BORDER_RADIUS.lg,
            padding: SPACING.lg,
            marginBottom: SPACING.xl,
          }}
        >
          <Text
            style={{
              fontSize: FONT_SIZES.lg,
              fontWeight: "700",
              color: COLORS.text,
              marginBottom: SPACING.md,
            }}
          >
            Spécialisations
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: SPACING.sm }}>
            {tutor.specializations.map((spec: string, index: number) => (
              <View
                key={index}
                style={{
                  backgroundColor: COLORS.primaryLight,
                  paddingHorizontal: SPACING.md,
                  paddingVertical: SPACING.sm,
                  borderRadius: BORDER_RADIUS.full,
                }}
              >
                <Text style={{ color: COLORS.primary, fontWeight: "600", fontSize: FONT_SIZES.sm }}>{spec}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <TouchableOpacity
        onPress={() => setShowBookingModal(true)}
        style={{
          backgroundColor: COLORS.primary,
          paddingVertical: SPACING.lg,
          borderRadius: BORDER_RADIUS.md,
          alignItems: "center",
          marginBottom: SPACING.lg,
        }}
      >
        <Text style={{ color: COLORS.white, fontWeight: "600", fontSize: FONT_SIZES.lg }}>Réserver une session</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => router.push(`/(app)/message-conversation?tutorId=${id}`)}
        style={{
          backgroundColor: COLORS.secondary,
          paddingVertical: SPACING.lg,
          borderRadius: BORDER_RADIUS.md,
          alignItems: "center",
          flexDirection: "row",
          justifyContent: "center",
          gap: SPACING.sm,
        }}
      >
        <Ionicons name="chatbubble" size={20} color={COLORS.white} />
        <Text style={{ color: COLORS.white, fontWeight: "600", fontSize: FONT_SIZES.lg }}>Envoyer un message</Text>
      </TouchableOpacity>

      <Modal
        visible={showBookingModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowBookingModal(false)}
      >
        <View style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.5)" }}>
          <View
            style={{
              backgroundColor: COLORS.background,
              borderTopLeftRadius: BORDER_RADIUS.xl,
              borderTopRightRadius: BORDER_RADIUS.xl,
              padding: SPACING.lg,
              maxHeight: "90%",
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
                Réserver une session
              </Text>
              <TouchableOpacity onPress={() => setShowBookingModal(false)}>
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
                  placeholder="Titre de la session"
                  placeholderTextColor={COLORS.textLight}
                  value={bookingForm.title}
                  onChangeText={(text) => setBookingForm({ ...bookingForm, title: text })}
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
                  placeholder="Décrivez ce que vous souhaitez apprendre"
                  placeholderTextColor={COLORS.textLight}
                  value={bookingForm.description}
                  onChangeText={(text) => setBookingForm({ ...bookingForm, description: text })}
                  multiline
                />
              </View>

              <View style={{ marginBottom: SPACING.lg }}>
                <Text
                  style={{ fontSize: FONT_SIZES.md, fontWeight: "600", color: COLORS.text, marginBottom: SPACING.sm }}
                >
                  Date et heure
                </Text>
                <View style={{ flexDirection: "row", gap: SPACING.sm }}>
                  <TouchableOpacity
                    onPress={() => setShowDatePicker(true)}
                    style={{
                      flex: 1,
                      borderWidth: 1,
                      borderColor: COLORS.border,
                      borderRadius: BORDER_RADIUS.md,
                      paddingHorizontal: SPACING.md,
                      paddingVertical: SPACING.md,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: SPACING.sm,
                    }}
                  >
                    <Ionicons name="calendar" size={20} color={COLORS.primary} />
                    <Text style={{ color: COLORS.text, fontSize: FONT_SIZES.md }}>
                      {bookingForm.scheduled_at.toLocaleDateString()}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => setShowTimePicker(true)}
                    style={{
                      flex: 1,
                      borderWidth: 1,
                      borderColor: COLORS.border,
                      borderRadius: BORDER_RADIUS.md,
                      paddingHorizontal: SPACING.md,
                      paddingVertical: SPACING.md,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: SPACING.sm,
                    }}
                  >
                    <Ionicons name="time" size={20} color={COLORS.primary} />
                    <Text style={{ color: COLORS.text, fontSize: FONT_SIZES.md }}>
                      {bookingForm.scheduled_at.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </Text>
                  </TouchableOpacity>
                </View>

                {showDatePicker && (
                  <DateTimePicker
                    value={bookingForm.scheduled_at}
                    mode="date"
                    display="default"
                    onChange={handleDateChange}
                    minimumDate={new Date()}
                  />
                )}

                {showTimePicker && (
                  <DateTimePicker
                    value={bookingForm.scheduled_at}
                    mode="time"
                    display="default"
                    onChange={handleTimeChange}
                  />
                )}
              </View>

              <View style={{ marginBottom: SPACING.lg }}>
                <Text
                  style={{ fontSize: FONT_SIZES.md, fontWeight: "600", color: COLORS.text, marginBottom: SPACING.sm }}
                >
                  Durée (minutes)
                </Text>
                <View style={{ flexDirection: "row", gap: SPACING.sm }}>
                  {[30, 60, 90, 120].map((duration) => (
                    <TouchableOpacity
                      key={duration}
                      onPress={() => setBookingForm({ ...bookingForm, duration_minutes: duration })}
                      style={{
                        flex: 1,
                        paddingVertical: SPACING.md,
                        borderRadius: BORDER_RADIUS.md,
                        backgroundColor: bookingForm.duration_minutes === duration ? COLORS.primary : COLORS.surface,
                        alignItems: "center",
                        borderWidth: 1,
                        borderColor: bookingForm.duration_minutes === duration ? COLORS.primary : COLORS.border,
                      }}
                    >
                      <Text
                        style={{
                          color: bookingForm.duration_minutes === duration ? COLORS.white : COLORS.text,
                          fontWeight: "600",
                        }}
                      >
                        {duration}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View
                style={{
                  backgroundColor: COLORS.surface,
                  padding: SPACING.md,
                  borderRadius: BORDER_RADIUS.md,
                  marginBottom: SPACING.lg,
                }}
              >
                <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: SPACING.sm }}>
                  <Text style={{ color: COLORS.textSecondary }}>Tarif horaire:</Text>
                  <Text style={{ color: COLORS.text, fontWeight: "600" }}>{tutor.hourly_rate}$/h</Text>
                </View>
                <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: SPACING.sm }}>
                  <Text style={{ color: COLORS.textSecondary }}>Durée:</Text>
                  <Text style={{ color: COLORS.text, fontWeight: "600" }}>{bookingForm.duration_minutes} min</Text>
                </View>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    paddingTop: SPACING.sm,
                    borderTopWidth: 1,
                    borderTopColor: COLORS.border,
                  }}
                >
                  <Text style={{ color: COLORS.text, fontWeight: "700", fontSize: FONT_SIZES.lg }}>Total:</Text>
                  <Text style={{ color: COLORS.success, fontWeight: "700", fontSize: FONT_SIZES.lg }}>
                    {((bookingForm.duration_minutes / 60) * tutor.hourly_rate).toFixed(2)}$
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                onPress={handleBookSession}
                style={{
                  backgroundColor: COLORS.primary,
                  paddingVertical: SPACING.md,
                  borderRadius: BORDER_RADIUS.md,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: COLORS.white, fontWeight: "600", fontSize: FONT_SIZES.md }}>
                  Confirmer la réservation
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  )
}

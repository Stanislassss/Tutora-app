"use client"
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native"
import { useRouter } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { LinearGradient } from "expo-linear-gradient"
import { COLORS } from "@constants/colors"

export default function LandingPage() {
  const router = useRouter()

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <LinearGradient colors={[COLORS.primary, COLORS.secondary, COLORS.accent]} style={styles.header}>
        <Text style={styles.logo}>TutorConnect</Text>
        <Text style={styles.tagline}>
          Apprenez avec les meilleurs tuteurs{"\n"}Enseignez et partagez vos connaissances
        </Text>
      </LinearGradient>

      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pourquoi TutorConnect ?</Text>

          <View style={styles.features}>
            <FeatureCard
              icon="school"
              title="Tuteurs Qualifiés"
              description="Accédez à des tuteurs vérifiés et expérimentés dans diverses matières"
            />
            <FeatureCard
              icon="calendar"
              title="Sessions Flexibles"
              description="Réservez des sessions adaptées à votre emploi du temps"
            />
            <FeatureCard
              icon="videocam"
              title="Cours en Ligne"
              description="Apprenez de n'importe où avec nos sessions vidéo en direct"
            />
            <FeatureCard
              icon="star"
              title="Suivi des Progrès"
              description="Suivez votre évolution et atteignez vos objectifs d'apprentissage"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Comment ça marche ?</Text>

          <View style={styles.steps}>
            <StepCard number="1" title="Inscrivez-vous" description="Créez votre compte étudiant ou tuteur" />
            <StepCard number="2" title="Trouvez votre tuteur" description="Parcourez les profils et choisissez" />
            <StepCard number="3" title="Réservez une session" description="Sélectionnez une date et une heure" />
            <StepCard number="4" title="Apprenez" description="Participez à la session en ligne" />
          </View>
        </View>

        <View style={styles.ctaSection}>
          <Text style={styles.ctaTitle}>Prêt à commencer ?</Text>
          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            onPress={() => router.push("/(auth)/register")}
          >
            <Text style={styles.buttonTextPrimary}>S'inscrire</Text>
            <Ionicons name="arrow-forward" size={20} color="white" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={() => router.push("/(auth)/login")}
          >
            <Text style={styles.buttonTextSecondary}>Se connecter</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  )
}

function FeatureCard({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <View style={styles.featureCard}>
      <View style={styles.iconContainer}>
        <Ionicons name={icon as any} size={32} color={COLORS.primary} />
      </View>
      <Text style={styles.featureTitle}>{title}</Text>
      <Text style={styles.featureDescription}>{description}</Text>
    </View>
  )
}

function StepCard({ number, title, description }: { number: string; title: string; description: string }) {
  return (
    <View style={styles.stepCard}>
      <View style={styles.stepNumber}>
        <Text style={styles.stepNumberText}>{number}</Text>
      </View>
      <View style={styles.stepContent}>
        <Text style={styles.stepTitle}>{title}</Text>
        <Text style={styles.stepDescription}>{description}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    padding: 48,
    paddingTop: 80,
    paddingBottom: 60,
    alignItems: "center",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  logo: {
    fontSize: 36,
    fontWeight: "800",
    color: "white",
    marginBottom: 16,
  },
  tagline: {
    fontSize: 16,
    color: "white",
    textAlign: "center",
    lineHeight: 24,
  },
  content: {
    padding: 24,
  },
  section: {
    marginBottom: 40,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 20,
  },
  features: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  featureCard: {
    width: "48%",
    backgroundColor: "white",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: `${COLORS.primary}15`,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 8,
    textAlign: "center",
  },
  featureDescription: {
    fontSize: 13,
    color: COLORS.textLight,
    textAlign: "center",
    lineHeight: 18,
  },
  steps: {
    gap: 16,
  },
  stepCard: {
    flexDirection: "row",
    backgroundColor: "white",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  stepNumber: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  stepNumberText: {
    fontSize: 24,
    fontWeight: "700",
    color: "white",
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 4,
  },
  stepDescription: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  ctaSection: {
    marginTop: 20,
    alignItems: "center",
  },
  ctaTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 24,
  },
  button: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginBottom: 16,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
  },
  secondaryButton: {
    backgroundColor: "white",
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  buttonTextPrimary: {
    fontSize: 18,
    fontWeight: "600",
    color: "white",
    marginRight: 8,
  },
  buttonTextSecondary: {
    fontSize: 18,
    fontWeight: "600",
    color: COLORS.primary,
  },
})

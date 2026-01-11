Plateforme de Tutorat - Application Mobile React Native
Une application mobile moderne et riche en fonctionnalités pour le tutorat en ligne, construite avec React Native et Expo.
Prérequis
Node.js 18+
npm ou yarn
Expo CLI : npm install -g expo-cli
Android Studio ou  (pour le développement natif)
Installation
Bash
# Installer les dépendances
npm install

# ou
yarn install
Configuration
Copier .env.example vers .env
Mettre à jour l'URL de l'API pour pointer vers votre backend :
EXPO_PUBLIC_API_URL=http://votre-url-backend/api
Lancer l'Application
Serveur de Développement
Bash
npm start
Android
Bash
npm run android
iOS
Bash
npm run ios
Web
Bash
npm run web
Structure du Projet
frontend/
├── app/                    # Navigation Expo Router
│   ├── (auth)/            # Écrans d'authentification
│   ├── (app)/             # Écrans de l'application
│   └── _layout.tsx        # Mise en page racine
├── components/            # Composants réutilisables
├── screens/               # Composants d'écran
├── hooks/                 # Hooks personnalisés
├── services/              # Services API
├── store/                 # Gestion d'état Zustand
├── utils/                 # Fonctions utilitaires
├── constants/             # Constantes (couleurs, espacement, etc.)
├── app.json              # Configuration Expo
├── package.json          # Dépendances
├── tsconfig.json         # Configuration TypeScript
└── README.md
Fonctionnalités
Authentification : Connexion/Inscription sécurisée basée sur JWT
Profils Utilisateurs : Profils étudiants et tuteurs personnalisables
Réservation de Séance : Planification de séance facile à utiliser
Messagerie Temps Réel : Messagerie instantanée basée sur WebSocket
Suivi des Progrès : Surveiller la progression de l'apprentissage
Notes & Avis : Noter les tuteurs et laisser des commentaires
Matériel Pédagogique : Accès aux ressources éducatives
Notifications : Notifications en temps réel
Gestion d'État
Zustand : Gestion d'état global légère
AsyncStorage : Stockage local persistant
Hooks Personnalisés : Encapsulation de logique réutilisable
Intégration API
Tous les appels API passent par un ApiService centralisé qui gère :
Les intercepteurs de requêtes/réponses
La gestion des tokens d'authentification
La gestion des erreurs
Le rafraîchissement automatique du token
Style
React Native : Composants natifs
Inspiré de Tailwind CSS : Style basé sur des constantes
Responsive : Design Mobile-first
Débogage
Activer les Redux DevTools pour le débogage :
Bash
# En développement
npm start -- --localhost
Déploiement
Construire l'APK (Android)
Bash
eas build --platform android --local
Construire l'IPA (iOS)
Bash
eas build --platform ios --local
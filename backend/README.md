Plateforme de Tutorat - API Backend
API Backend pour la plateforme de tutorat en ligne construite avec Django REST Framework.
Instructions d'Installation
1. Prérequis
Python 3.11
PostgreSQL 12+
Redis (pour Celery & Channels)
2. Installation
Bash
# Créer l'environnement virtuel
python -m venv venv

# Activer l'environnement virtuel
# Sur macOS/Linux :
source venv/bin/activate
# Sur Windows :
venv\Scripts\activate

# Installer les dépendances
pip install -r requirements.txt
3. Configuration de la Base de Données
Bash
# Créer le fichier .env
cp .env.example .env

# Mettre à jour .env avec vos identifiants de base de données

# Exécuter les migrations
python manage.py migrate

# Créer un super-utilisateur
python manage.py createsuperuser

# Charger les données initiales (matières)
python manage.py loaddata subjects
4. Lancement du Serveur
Bash
# Démarrer le serveur de développement
python manage.py runserver

# Dans un terminal séparé, démarrer le worker Celery
celery -A config worker -l info

# Dans un autre terminal, démarrer Celery beat (pour les tâches planifiées)
celery -A config beat -l info
L'API sera disponible à l'adresse : http://localhost:8000

Documentation de l'API
Endpoints d'Authentification
POST /api/auth/token/ - Obtenir le token JWT
POST /api/auth/token/refresh/ - Rafraîchir le token JWT
Endpoints Utilisateurs
POST /api/users/register/ - Inscrire un nouvel utilisateur
GET /api/users/me/ - Obtenir le profil de l'utilisateur actuel
PUT /api/users/update_profile/ - Mettre à jour le profil utilisateur
GET /api/users/tutors/ - Lister tous les tuteurs vérifiés
Endpoints de Tutorat
GET /api/tutoring/subjects/ - Lister les matières
GET /api/tutoring/sessions/ - Lister les séances de l'utilisateur
POST /api/tutoring/sessions/ - Créer une séance de tutorat
GET /api/tutoring/sessions/{id}/ - Obtenir les détails de la séance
POST /api/tutoring/sessions/{id}/cancel/ - Annuler la séance
POST /api/tutoring/sessions/{id}/complete/ - Terminer la séance
Endpoints de Messagerie
GET /api/messaging/conversations/ - Lister les conversations
POST /api/messaging/conversations/get_or_create/ - Obtenir ou créer une conversation
POST /api/messaging/conversations/{id}/send_message/ - Envoyer un message
GET /api/messaging/notifications/ - Lister les notifications
GET /api/messaging/notifications/unread/ - Obtenir les notifications non lues
Endpoints de Progression
GET /api/progress/progress/ - Obtenir la progression de l'étudiant
GET /api/progress/goals/ - Lister les objectifs d'apprentissage
POST /api/progress/goals/ - Créer un objectif d'apprentissage
Structure du Projet
backend/
├── config/                 # Configuration Django
│   ├── settings.py
│   ├── urls.py
│   ├── wsgi.py
│   ├── asgi.py
│   └── celery.py
├── apps/
│   ├── users/             # Gestion des utilisateurs
│   ├── tutoring/          # Séances de tutorat
│   ├── messaging/         # Messagerie & notifications
│   └── progress/          # Suivi des progrès
├── manage.py
├── requirements.txt
└── .env

Fonctionnalités
Authentification basée sur JWT
Gestion des rôles utilisateurs (Étudiant/Tuteur)
Réservation et gestion des séances
Messagerie temps réel avec WebSockets
Gestion du matériel pédagogique
Suivi des progrès
Système de notifications
Système de notation et d'avis
Migrations de Base de Données
Bash
# Créer les migrations
python manage.py makemigrations

# Appliquer les migrations
python manage.py migrate

# Voir le statut des migrations
python manage.py showmigrations
Tutoring Platform API Documentation
Base URL
`http://localhost:8000/api\`
Authentication
All endpoints (except registration and login) require JWT authentication via the Authorization header:
Authorization: Bearer <access_token>
Authentication Endpoints
Obtain Token
POST `/auth/token/`
Request:
json
{
"email": "user@example.com",
"password": "password123"
}
Response:
json
{
"access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
"refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
Refresh Token
POST `/auth/token/refresh/`
Request:
json
{
"refresh": "<refresh_token>"
}
User Endpoints
Register New User
POST `/users/register/`
Request:
json
{
"email": "newuser@example.com",
"password": "securepassword123",
"password_confirm": "securepassword123",
"first_name": "John",
"last_name": "Doe",
"user_type": "student",
"phone_number": "+1234567890"
}
Response (201):
json
{
"message": "User created successfully",
"user_id": 1
}
Get Current User Profile
GET `/users/me/`
Response:
json
{
"id": 1,
"email": "user@example.com",
"first_name": "John",
"last_name": "Doe",
"user_type": "student",
"phone_number": "+1234567890",
"profile_picture": null,
"bio": "I love learning!",
"specializations": null,
"hourly_rate": null,
"is_verified": false,
"rating": 0,
"total_sessions": 0,
"created_at": "2024-01-15T10:00:00Z"
}
Update Profile
PUT `/users/update_profile/`
Request:
json
{
"bio": "Updated bio",
"phone_number": "+9876543210"
}
Response:
json
{
"id": 1,
"bio": "Updated bio",
"phone_number": "+9876543210",
...
}
List All Tutors
GET `/users/tutors/?specialization=Mathematics`
Query Parameters:
`specialization` (optional): Filter by subject
Response:
json
[
{
"id": 2,
"email": "tutor@example.com",
"first_name": "Jane",
"last_name": "Smith",
"profile_picture": null,
"bio": "Expert in Mathematics",
"specializations": "Mathematics, Physics",
"hourly_rate": "50.00",
"is_verified": true,
"total_sessions": 25,
"average_rating": 4.8
}
]
Tutoring Sessions Endpoints
List Sessions
GET `/tutoring/sessions/?status=scheduled`
Query Parameters:
`status` (optional): scheduled, ongoing, completed, cancelled
`page` (optional): Page number
Response:
json
[
{
"id": 1,
"tutor": 2,
"tutor_name": "Jane Smith",
"student": 1,
"student_name": "John Doe",
"subject": 1,
"subject_name": "Mathematics",
"title": "Algebra Session",
"description": "Learning quadratic equations",
"scheduled_at": "2024-01-20T14:00:00Z",
"duration_minutes": 60,
"status": "scheduled",
"rate": "50.00",
"total_cost": "50.00",
"meeting_url": null,
"created_at": "2024-01-15T10:00:00Z"
}
]
Create Session
POST `/tutoring/sessions/`
Request:
json
{
"tutor": 2,
"subject": 1,
"title": "Algebra Session",
"description": "Learning quadratic equations",
"scheduled_at": "2024-01-20T14:00:00Z",
"duration_minutes": 60,
"rate": "50.00"
}
Response (201):
json
{
"id": 1,
...session data...
}
Get Session Details
GET `/tutoring/sessions/1/`
Response includes materials:
json
{
"id": 1,
...session data...,
"materials": [
{
"id": 1,
"title": "Notes",
"material_type": "document",
"file": null,
"url": "https://example.com/notes"
}
]
}
Cancel Session
POST `/tutoring/sessions/1/cancel/`
Response:
json
{
"id": 1,
"status": "cancelled",
...
}
Complete Session
POST `/tutoring/sessions/1/complete/`
Response:
json
{
"id": 1,
"status": "completed",
...
}
Messaging Endpoints
List Conversations
GET `/messaging/conversations/`
Response:
json
[
{
"id": 1,
"participants": [1, 2],
"last_message": {
"id": 10,
"content": "See you soon!",
"sender": "John Doe"
},
"created_at": "2024-01-10T10:00:00Z"
}
]
Get or Create Conversation
POST `/messaging/conversations/get_or_create/`
Request:
json
{
"other_user_id": 2
}
Response:
json
{
"id": 1,
"participants": [1, 2],
...
}
Send Message
POST `/messaging/conversations/1/send_message/`
Request:
json
{
"content": "Hello! Ready for the session?"
}
Response (201):
json
{
"id": 11,
"conversation": 1,
"sender": 1,
"sender_name": "John Doe",
"content": "Hello! Ready for the session?",
"created_at": "2024-01-15T10:30:00Z"
}
Get Notifications
GET `/messaging/notifications/?is_read=false`
Response:
json
[
{
"id": 1,
"notification_type": "session_booked",
"title": "New Session Booked",
"content": "Jane Smith booked a session with you",
"is_read": false,
"created_at": "2024-01-15T10:00:00Z"
}
]
Progress Endpoints
Get Student Progress
GET `/progress/progress/`
Response:
json
{
"id": 1,
"student": 1,
"total_hours_learned": 15.5,
"total_sessions_completed": 10,
"subjects_studied": "Mathematics, Physics",
"last_updated": "2024-01-15T10:00:00Z"
}
List Learning Goals
GET `/progress/goals/?is_completed=false`
Response:
json
[
{
"id": 1,
"student": 1,
"title": "Master Calculus",
"description": "Learn and practice all calculus topics",
"target_date": "2024-03-15",
"is_completed": false,
"completed_date": null,
"created_at": "2024-01-01T10:00:00Z"
}
]
Create Learning Goal
POST `/progress/goals/`
Request:
json
{
"title": "Master Calculus",
"description": "Learn and practice all calculus topics",
"target_date": "2024-03-15"
}
Response (201):
json
{
"id": 1,
...goal data...
}
Error Responses
400 Bad Request
json
{
"field": ["Error message"]
}
401 Unauthorized
json
{
"detail": "Authentication credentials were not provided."
}
403 Forbidden
json
{
"detail": "You do not have permission to perform this action."
}
404 Not Found
json
{
"detail": "Not found."
}
500 Server Error
json
{
"detail": "Server error"
}
Rate Limiting
Anonymous users: 100 requests/hour
Authenticated users: 1000 requests/hour
Headers:
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1610690400
Pagination
Default page size: 20 items per page
Query Parameters:
`page`: Page number (default: 1)
`page_size`: Items per page (max: 100)
Response includes:
json
{
"count": 50,
"next": "http://localhost:8000/api/users/?page=2",
"previous": null,
"results": [...]
}
Fournis moi le tout dans l'éditeur de code prêt à copier coller
warning
Model
ThinkingThoughts
Expand to view model thoughts

chevron_right
Voici la documentation de l'API traduite en français, formatée en Markdown et prête à être copiée dans votre fichier API_DOCUMENTATION.md.
code
Markdown
# Documentation de l'API - Plateforme de Tutorat

## URL de Base
`http://localhost:8000/api`

## Authentification
Tous les endpoints (sauf l'inscription et la connexion) nécessitent une authentification JWT via l'en-tête Authorization :

Authorization: Bearer <access_token>


---

## Endpoints d'Authentification

### Obtenir un Token (Connexion)
**POST** `/auth/token/`

Requête :
```json
{
  "email": "user@example.com",
  "password": "password123"
}
Réponse :
code
JSON
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
Rafraîchir le Token
POST /auth/token/refresh/
Requête :
code
JSON
{
  "refresh": "<refresh_token>"
}
Endpoints Utilisateurs
Inscrire un nouvel utilisateur
POST /users/register/
Requête :
code
JSON
{
  "email": "newuser@example.com",
  "password": "securepassword123",
  "password_confirm": "securepassword123",
  "first_name": "John",
  "last_name": "Doe",
  "user_type": "student",
  "phone_number": "+1234567890"
}
Réponse (201) :
code
JSON
{
  "message": "User created successfully",
  "user_id": 1
}
Obtenir le profil de l'utilisateur actuel
GET /users/me/
Réponse :
code
JSON
{
  "id": 1,
  "email": "user@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "user_type": "student",
  "phone_number": "+1234567890",
  "profile_picture": null,
  "bio": "I love learning!",
  "specializations": null,
  "hourly_rate": null,
  "is_verified": false,
  "rating": 0,
  "total_sessions": 0,
  "created_at": "2024-01-15T10:00:00Z"
}
Mettre à jour le profil
PUT /users/update_profile/
Requête :
code
JSON
{
  "bio": "Updated bio",
  "phone_number": "+9876543210"
}
Réponse :
code
JSON
{
  "id": 1,
  "bio": "Updated bio",
  "phone_number": "+9876543210",
  ...
}
Lister tous les tuteurs
GET /users/tutors/?specialization=Mathematics
Paramètres de requête :
specialization (optionnel) : Filtrer par matière
Réponse :
code
JSON
[
  {
    "id": 2,
    "email": "tutor@example.com",
    "first_name": "Jane",
    "last_name": "Smith",
    "profile_picture": null,
    "bio": "Expert in Mathematics",
    "specializations": "Mathematics, Physics",
    "hourly_rate": "50.00",
    "is_verified": true,
    "total_sessions": 25,
    "average_rating": 4.8
  }
]
Endpoints des Séances de Tutorat
Lister les séances
GET /tutoring/sessions/?status=scheduled
Paramètres de requête :
status (optionnel) : scheduled (prévue), ongoing (en cours), completed (terminée), cancelled (annulée)
page (optionnel) : Numéro de page
Réponse :
code
JSON
[
  {
    "id": 1,
    "tutor": 2,
    "tutor_name": "Jane Smith",
    "student": 1,
    "student_name": "John Doe",
    "subject": 1,
    "subject_name": "Mathematics",
    "title": "Algebra Session",
    "description": "Learning quadratic equations",
    "scheduled_at": "2024-01-20T14:00:00Z",
    "duration_minutes": 60,
    "status": "scheduled",
    "rate": "50.00",
    "total_cost": "50.00",
    "meeting_url": null,
    "created_at": "2024-01-15T10:00:00Z"
  }
]
Créer une séance
POST /tutoring/sessions/
Requête :
code
JSON
{
  "tutor": 2,
  "subject": 1,
  "title": "Algebra Session",
  "description": "Learning quadratic equations",
  "scheduled_at": "2024-01-20T14:00:00Z",
  "duration_minutes": 60,
  "rate": "50.00"
}
Réponse (201) :
code
JSON
{
  "id": 1,
  ...données de la séance...
}
Obtenir les détails d'une séance
GET /tutoring/sessions/1/
La réponse inclut le matériel pédagogique :
code
JSON
{
  "id": 1,
  ...données de la séance...,
  "materials": [
    {
      "id": 1,
      "title": "Notes",
      "material_type": "document",
      "file": null,
      "url": "https://example.com/notes"
    }
  ]
}
Annuler une séance
POST /tutoring/sessions/1/cancel/
Réponse :
code
JSON
{
  "id": 1,
  "status": "cancelled",
  ...
}
Terminer une séance
POST /tutoring/sessions/1/complete/
Réponse :
code
JSON
{
  "id": 1,
  "status": "completed",
  ...
}
Endpoints de Messagerie
Lister les conversations
GET /messaging/conversations/
Réponse :
code
JSON
[
  {
    "id": 1,
    "participants": [1, 2],
    "last_message": {
      "id": 10,
      "content": "See you soon!",
      "sender": "John Doe"
    },
    "created_at": "2024-01-10T10:00:00Z"
  }
]
Obtenir ou Créer une Conversation
POST /messaging/conversations/get_or_create/
Requête :
code
JSON
{
  "other_user_id": 2
}
Réponse :
code
JSON
{
  "id": 1,
  "participants": [1, 2],
  ...
}
Envoyer un message
POST /messaging/conversations/1/send_message/
Requête :
code
JSON
{
  "content": "Hello! Ready for the session?"
}
Réponse (201) :
code
JSON
{
  "id": 11,
  "conversation": 1,
  "sender": 1,
  "sender_name": "John Doe",
  "content": "Hello! Ready for the session?",
  "created_at": "2024-01-15T10:30:00Z"
}
Obtenir les notifications
GET /messaging/notifications/?is_read=false
Réponse :
code
JSON
[
  {
    "id": 1,
    "notification_type": "session_booked",
    "title": "New Session Booked",
    "content": "Jane Smith booked a session with you",
    "is_read": false,
    "created_at": "2024-01-15T10:00:00Z"
  }
]
Endpoints de Progression
Obtenir la progression de l'étudiant
GET /progress/progress/
Réponse :
code
JSON
{
  "id": 1,
  "student": 1,
  "total_hours_learned": 15.5,
  "total_sessions_completed": 10,
  "subjects_studied": "Mathematics, Physics",
  "last_updated": "2024-01-15T10:00:00Z"
}
Lister les objectifs d'apprentissage
GET /progress/goals/?is_completed=false
Réponse :
code
JSON
[
  {
    "id": 1,
    "student": 1,
    "title": "Master Calculus",
    "description": "Learn and practice all calculus topics",
    "target_date": "2024-03-15",
    "is_completed": false,
    "completed_date": null,
    "created_at": "2024-01-01T10:00:00Z"
  }
]
Créer un objectif d'apprentissage
POST /progress/goals/
Requête :
code
JSON
{
  "title": "Master Calculus",
  "description": "Learn and practice all calculus topics",
  "target_date": "2024-03-15"
}
Réponse (201) :
code
JSON
{
  "id": 1,
  ...données de l'objectif...
}
Réponses d'Erreur
400 Bad Request (Mauvaise Requête)
code
JSON
{
  "field": ["Error message"]
}
401 Unauthorized (Non Autorisé)
code
JSON
{
  "detail": "Authentication credentials were not provided."
}
403 Forbidden (Interdit)
code
JSON
{
  "detail": "You do not have permission to perform this action."
}
404 Not Found (Non Trouvé)
code
JSON
{
  "detail": "Not found."
}
500 Server Error (Erreur Serveur)
code
JSON
{
  "detail": "Server error"
}
Limitation de Débit (Rate Limiting)
Utilisateurs anonymes : 100 requêtes/heure
Utilisateurs authentifiés : 1000 requêtes/heure
En-têtes de réponse :
code
Code
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1610690400
Pagination
Taille de page par défaut : 20 éléments par page
Paramètres de requête :
page : Numéro de la page (défaut : 1)
page_size : Éléments par page (max : 100)
La réponse inclut :
code
JSON
{
  "count": 50,
  "next": "http://localhost:8000/api/users/?page=2",
  "previous": null,
  "results": [...]
}


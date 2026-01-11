from django.contrib.auth.models import AbstractUser
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator

class User(AbstractUser):
    """
    Modèle utilisateur personnalisé avec authentification par email
    Supporte les rôles Étudiant et Tuteur
    """
    USER_TYPE_CHOICES = (
        ('student', 'Étudiant'),
        ('tutor', 'Tuteur'),
        ('admin', 'Administrateur'),
    )
    
    email = models.EmailField(unique=True, db_index=True, verbose_name="Email")
    username = None
    
    user_type = models.CharField(
        max_length=20,
        choices=USER_TYPE_CHOICES,
        default='student',
        verbose_name="Type d'utilisateur"
    )
    
    phone_number = models.CharField(
        max_length=20,
        blank=True,
        null=True,
        verbose_name="Numéro de téléphone"
    )
    profile_picture = models.ImageField(
        upload_to='profiles/',
        blank=True,
        null=True,
        verbose_name="Photo de profil"
    )
    bio = models.TextField(blank=True, null=True, verbose_name="Biographie")
    
    # Champs spécifiques aux tuteurs
    specializations = models.CharField(
        max_length=500,
        blank=True,
        verbose_name="Spécialisations",
        help_text="Liste de matières/spécialisations séparées par des virgules"
    )
    
    CURRENCY_CHOICES = (
        ('XAF', 'Franc CFA'),
        ('USD', 'Dollar US'),
    )
    
    hourly_rate = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(0)],
        verbose_name="Tarif horaire"
    )
    
    currency = models.CharField(
        max_length=3,
        choices=CURRENCY_CHOICES,
        default='XAF',
        verbose_name="Devise"
    )
    
    # Statistiques et vérification
    is_verified = models.BooleanField(default=False, verbose_name="Vérifié")
    rating = models.FloatField(
        default=0.0,
        validators=[MinValueValidator(0), MaxValueValidator(5)],
        verbose_name="Note moyenne"
    )
    total_sessions = models.IntegerField(default=0, verbose_name="Nombre total de sessions")
    
    # Horodatage
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Date de création")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Date de modification")
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['first_name', 'last_name']
    
    class Meta:
        ordering = ['-created_at']
        verbose_name = "Utilisateur"
        verbose_name_plural = "Utilisateurs"
        indexes = [
            models.Index(fields=['email']),
            models.Index(fields=['user_type']),
        ]
    
    def __str__(self):
        return f"{self.get_full_name()} ({self.get_user_type_display()})"
    
    @property
    def full_name(self):
        return self.get_full_name()


class Qualification(models.Model):
    """Qualifications et certifications des tuteurs"""
    
    VERIFICATION_STATUS_CHOICES = (
        ('pending', 'En attente'),
        ('verified', 'Vérifié'),
        ('rejected', 'Rejeté'),
    )
    
    tutor = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='qualifications',
        limit_choices_to={'user_type': 'tutor'},
        verbose_name="Tuteur"
    )
    title = models.CharField(max_length=200, verbose_name="Titre")
    certificate = models.FileField(
        upload_to='certificates/',
        verbose_name="Certificat"
    )
    verification_status = models.CharField(
        max_length=20,
        choices=VERIFICATION_STATUS_CHOICES,
        default='pending',
        verbose_name="Statut de vérification"
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Date de création")
    
    class Meta:
        ordering = ['-created_at']
        verbose_name = "Qualification"
        verbose_name_plural = "Qualifications"
    
    def __str__(self):
        return f"{self.tutor.email} - {self.title}"


class Review(models.Model):
    """Avis des étudiants sur les tuteurs"""
    tutor = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='reviews_received',
        limit_choices_to={'user_type': 'tutor'},
        verbose_name="Tuteur"
    )
    student = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='reviews_given',
        limit_choices_to={'user_type': 'student'},
        verbose_name="Étudiant"
    )
    rating = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        verbose_name="Note"
    )
    comment = models.TextField(verbose_name="Commentaire")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Date de création")
    
    class Meta:
        unique_together = ('tutor', 'student')
        ordering = ['-created_at']
        verbose_name = "Avis"
        verbose_name_plural = "Avis"
    
    def __str__(self):
        return f"Avis: {self.student.email} -> {self.tutor.email} ({self.rating}★)"

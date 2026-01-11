from django.db import models
from django.contrib.auth import get_user_model
from django.core.validators import MinValueValidator

User = get_user_model()

class Subject(models.Model):
    """Matières disponibles pour le tutorat"""
    name = models.CharField(max_length=100, unique=True, verbose_name="Nom")
    description = models.TextField(blank=True, verbose_name="Description")
    
    def __str__(self):
        return self.name
    
    class Meta:
        ordering = ['name']
        verbose_name = "Matière"
        verbose_name_plural = "Matières"


class TutoringSession(models.Model):
    """Séance de tutorat"""
    STATUS_CHOICES = (
        ('scheduled', 'Programmée'),
        ('ongoing', 'En cours'),
        ('completed', 'Terminée'),
        ('cancelled', 'Annulée'),
    )
    
    tutor = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='sessions_as_tutor',
        limit_choices_to={'user_type': 'tutor'},
        verbose_name="Tuteur"
    )
    student = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='sessions_as_student',
        limit_choices_to={'user_type': 'student'},
        verbose_name="Étudiant"
    )
    
    subject = models.ForeignKey(
        Subject,
        on_delete=models.SET_NULL,
        null=True,
        verbose_name="Matière"
    )
    title = models.CharField(max_length=200, verbose_name="Titre")
    description = models.TextField(verbose_name="Description")
    
    scheduled_at = models.DateTimeField(verbose_name="Programmée le")
    duration_minutes = models.IntegerField(
        default=60,
        validators=[MinValueValidator(15)],
        verbose_name="Durée (minutes)"
    )
    
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='scheduled',
        verbose_name="Statut"
    )
    
    rate = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        verbose_name="Tarif horaire"
    )
    currency = models.CharField(
        max_length=3,
        default='XAF',
        verbose_name="Devise"
    )
    total_cost = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        verbose_name="Coût total"
    )
    
    # Détails de la réunion
    meeting_url = models.URLField(blank=True, null=True, verbose_name="Lien de réunion")
    notes = models.TextField(blank=True, verbose_name="Notes")
    
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Date de création")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Date de modification")
    
    class Meta:
        ordering = ['-scheduled_at']
        verbose_name = "Séance de tutorat"
        verbose_name_plural = "Séances de tutorat"
        indexes = [
            models.Index(fields=['student', 'status']),
            models.Index(fields=['tutor', 'status']),
            models.Index(fields=['scheduled_at']),
        ]
    
    def __str__(self):
        return f"{self.student.email} - {self.tutor.email} ({self.scheduled_at})"
    
    def save(self, *args, **kwargs):
        # Calculer le coût total
        if not self.total_cost and self.rate:
            from decimal import Decimal
            self.total_cost = (Decimal(str(self.duration_minutes)) / Decimal('60')) * self.rate
        super().save(*args, **kwargs)


class StudyMaterial(models.Model):
    """Ressources et matériaux pédagogiques"""
    TYPE_CHOICES = (
        ('document', 'Document'),
        ('video', 'Vidéo'),
        ('link', 'Lien'),
        ('assignment', 'Devoir'),
    )
    
    session = models.ForeignKey(
        TutoringSession,
        on_delete=models.CASCADE,
        related_name='materials',
        verbose_name="Séance"
    )
    
    title = models.CharField(max_length=200, verbose_name="Titre")
    material_type = models.CharField(
        max_length=20,
        choices=TYPE_CHOICES,
        verbose_name="Type de matériel"
    )
    description = models.TextField(blank=True, verbose_name="Description")
    
    # Fichier ou URL
    file = models.FileField(
        upload_to='study_materials/',
        blank=True,
        null=True,
        verbose_name="Fichier"
    )
    url = models.URLField(blank=True, null=True, verbose_name="URL")
    
    uploaded_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        verbose_name="Téléchargé par"
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Date de création")
    
    class Meta:
        ordering = ['-created_at']
        verbose_name = "Matériel pédagogique"
        verbose_name_plural = "Matériaux pédagogiques"
    
    def __str__(self):
        return f"{self.title} ({self.get_material_type_display()})"

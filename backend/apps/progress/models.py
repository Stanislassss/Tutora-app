from django.db import models
from django.contrib.auth import get_user_model
from apps.tutoring.models import TutoringSession

User = get_user_model()

class StudentProgress(models.Model):
    """Suivi de la progression des étudiants"""
    student = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='progress',
        limit_choices_to={'user_type': 'student'},
        verbose_name="Étudiant"
    )
    
    total_hours_learned = models.FloatField(
        default=0,
        verbose_name="Total d'heures apprises"
    )
    total_sessions_completed = models.IntegerField(
        default=0,
        verbose_name="Nombre total de séances terminées"
    )
    subjects_studied = models.CharField(
        max_length=500,
        blank=True,
        verbose_name="Matières étudiées"
    )
    
    last_updated = models.DateTimeField(auto_now=True, verbose_name="Dernière mise à jour")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Date de création")
    
    def __str__(self):
        return f"Progression de {self.student.email}"
    
    class Meta:
        verbose_name = "Progression de l'étudiant"
        verbose_name_plural = "Progressions des étudiants"
    
    def update_progress(self):
        """Mettre à jour la progression depuis les séances terminées"""
        completed_sessions = TutoringSession.objects.filter(
            student=self.student,
            status='completed'
        )
        
        self.total_sessions_completed = completed_sessions.count()
        self.total_hours_learned = sum(
            s.duration_minutes / 60 for s in completed_sessions
        )
        
        # Obtenir la liste des matières étudiées
        subjects = completed_sessions.values_list('subject__name', flat=True).distinct()
        self.subjects_studied = ', '.join(filter(None, subjects))
        
        self.save()


class ProgressMilestone(models.Model):
    """Jalons de progression atteints par les étudiants"""
    student = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='milestones',
        limit_choices_to={'user_type': 'student'},
        verbose_name="Étudiant"
    )
    
    title = models.CharField(max_length=200, verbose_name="Titre")
    description = models.TextField(verbose_name="Description")
    
    # Déclencheurs
    sessions_count = models.IntegerField(
        null=True,
        blank=True,
        verbose_name="Nombre de séances"
    )
    hours_count = models.FloatField(
        null=True,
        blank=True,
        verbose_name="Nombre d'heures"
    )
    
    achieved_at = models.DateTimeField(auto_now_add=True, verbose_name="Atteint le")
    
    def __str__(self):
        return f"{self.student.email} - {self.title}"
    
    class Meta:
        ordering = ['-achieved_at']
        verbose_name = "Jalon de progression"
        verbose_name_plural = "Jalons de progression"


class LearningGoal(models.Model):
    """Objectifs d'apprentissage fixés par les étudiants"""
    student = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='learning_goals',
        limit_choices_to={'user_type': 'student'},
        verbose_name="Étudiant"
    )
    
    title = models.CharField(max_length=200, verbose_name="Titre")
    description = models.TextField(verbose_name="Description")
    target_date = models.DateField(verbose_name="Date cible")
    
    is_completed = models.BooleanField(default=False, verbose_name="Terminé")
    completed_date = models.DateField(
        null=True,
        blank=True,
        verbose_name="Date de complétion"
    )
    
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Date de création")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Date de modification")
    
    def __str__(self):
        return f"{self.student.email} - {self.title}"
    
    class Meta:
        ordering = ['-target_date']
        verbose_name = "Objectif d'apprentissage"
        verbose_name_plural = "Objectifs d'apprentissage"

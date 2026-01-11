from django.contrib import admin
from .models import Subject, TutoringSession, StudyMaterial


@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display = ['name', 'description']
    search_fields = ['name', 'description']
    list_per_page = 50
    ordering = ['name']


@admin.register(TutoringSession)
class TutoringSessionAdmin(admin.ModelAdmin):
    list_display = ['get_session_title', 'get_tutor_name', 'get_student_name', 'scheduled_at', 'status', 'total_cost', 'currency']
    list_filter = ['status', 'scheduled_at', 'currency', 'created_at']
    search_fields = ['title', 'tutor__email', 'tutor__first_name', 'student__email', 'student__first_name', 'subject__name']
    readonly_fields = ['total_cost', 'created_at', 'updated_at']
    list_per_page = 50
    date_hierarchy = 'scheduled_at'
    
    fieldsets = (
        ('Participants', {
            'fields': ('tutor', 'student')
        }),
        ('Détails de la Séance', {
            'fields': ('subject', 'title', 'description', 'scheduled_at', 'duration_minutes')
        }),
        ('Statut & Tarification', {
            'fields': ('status', 'rate', 'currency', 'total_cost'),
            'description': 'Le coût total est calculé automatiquement'
        }),
        ('Informations de Réunion', {
            'fields': ('meeting_url', 'notes'),
            'classes': ('collapse',)
        }),
        ('Métadonnées', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def get_session_title(self, obj):
        return obj.title
    get_session_title.short_description = 'Titre'
    
    def get_tutor_name(self, obj):
        return obj.tutor.get_full_name()
    get_tutor_name.short_description = 'Tuteur'
    get_tutor_name.admin_order_field = 'tutor__first_name'
    
    def get_student_name(self, obj):
        return obj.student.get_full_name()
    get_student_name.short_description = 'Étudiant'
    get_student_name.admin_order_field = 'student__first_name'
    
    actions = ['mark_as_completed', 'mark_as_cancelled']
    
    def mark_as_completed(self, request, queryset):
        updated = queryset.update(status='completed')
        self.message_user(request, f'{updated} séance(s) marquée(s) comme terminée(s)')
    mark_as_completed.short_description = 'Marquer comme terminé'
    
    def mark_as_cancelled(self, request, queryset):
        updated = queryset.update(status='cancelled')
        self.message_user(request, f'{updated} séance(s) annulée(s)')
    mark_as_cancelled.short_description = 'Annuler la séance'


@admin.register(StudyMaterial)
class StudyMaterialAdmin(admin.ModelAdmin):
    list_display = ['title', 'get_session_title', 'material_type', 'get_uploaded_by_name', 'created_at']
    list_filter = ['material_type', 'created_at']
    search_fields = ['title', 'description', 'session__title', 'uploaded_by__email']
    readonly_fields = ['created_at']
    list_per_page = 50
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Séance', {
            'fields': ('session',)
        }),
        ('Détails du Matériel', {
            'fields': ('title', 'material_type', 'description')
        }),
        ('Contenu', {
            'fields': ('file', 'url'),
            'description': 'Ajoutez soit un fichier, soit une URL'
        }),
        ('Métadonnées', {
            'fields': ('uploaded_by', 'created_at'),
            'classes': ('collapse',)
        }),
    )
    
    def get_session_title(self, obj):
        return obj.session.title
    get_session_title.short_description = 'Séance'
    get_session_title.admin_order_field = 'session__title'
    
    def get_uploaded_by_name(self, obj):
        return obj.uploaded_by.get_full_name() if obj.uploaded_by else 'N/A'
    get_uploaded_by_name.short_description = 'Téléchargé par'

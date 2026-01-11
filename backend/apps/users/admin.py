from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Qualification, Review


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['email', 'first_name', 'last_name', 'user_type', 'hourly_rate', 'currency', 'is_verified', 'rating', 'created_at']
    list_filter = ['user_type', 'is_verified', 'currency', 'created_at']
    search_fields = ['email', 'first_name', 'last_name', 'specializations']
    readonly_fields = ['created_at', 'updated_at', 'total_sessions', 'rating']
    list_per_page = 50
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Authentification', {
            'fields': ('email', 'password')
        }),
        ('Informations Personnelles', {
            'fields': ('first_name', 'last_name', 'phone_number', 'profile_picture', 'bio')
        }),
        ('Type d\'Utilisateur', {
            'fields': ('user_type',)
        }),
        ('Informations Tuteur', {
            'fields': ('specializations', 'hourly_rate', 'currency'),
            'classes': ('collapse',),
            'description': 'Ces champs sont requis pour les tuteurs'
        }),
        ('Vérification & Statistiques', {
            'fields': ('is_verified', 'rating', 'total_sessions'),
            'description': 'Champs en lecture seule calculés automatiquement'
        }),
        ('Permissions', {
            'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions'),
            'classes': ('collapse',)
        }),
        ('Dates Importantes', {
            'fields': ('created_at', 'updated_at', 'last_login'),
            'classes': ('collapse',)
        }),
    )
    
    add_fieldsets = (
        ('Authentification', {
            'fields': ('email', 'password1', 'password2')
        }),
        ('Informations Personnelles', {
            'fields': ('first_name', 'last_name', 'user_type')
        }),
        ('Informations Tuteur (optionnel)', {
            'fields': ('hourly_rate', 'currency'),
            'classes': ('collapse',)
        }),
    )
    
    ordering = ['-created_at']
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs.select_related().prefetch_related('qualifications', 'reviews_received')


@admin.register(Qualification)
class QualificationAdmin(admin.ModelAdmin):
    list_display = ['get_tutor_name', 'title', 'verification_status', 'created_at']
    list_filter = ['verification_status', 'created_at']
    search_fields = ['tutor__email', 'tutor__first_name', 'tutor__last_name', 'title']
    readonly_fields = ['created_at']
    list_per_page = 50
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Informations du Tuteur', {
            'fields': ('tutor',)
        }),
        ('Détails de la Qualification', {
            'fields': ('title', 'certificate')
        }),
        ('Vérification', {
            'fields': ('verification_status',),
            'description': 'Changez le statut après avoir vérifié le certificat'
        }),
        ('Métadonnées', {
            'fields': ('created_at',),
            'classes': ('collapse',)
        }),
    )
    
    def get_tutor_name(self, obj):
        return obj.tutor.get_full_name()
    get_tutor_name.short_description = 'Tuteur'
    get_tutor_name.admin_order_field = 'tutor__first_name'
    
    actions = ['mark_as_verified', 'mark_as_rejected']
    
    def mark_as_verified(self, request, queryset):
        updated = queryset.update(verification_status='verified')
        self.message_user(request, f'{updated} qualification(s) vérifiée(s)')
    mark_as_verified.short_description = 'Marquer comme vérifié'
    
    def mark_as_rejected(self, request, queryset):
        updated = queryset.update(verification_status='rejected')
        self.message_user(request, f'{updated} qualification(s) rejetée(s)')
    mark_as_rejected.short_description = 'Marquer comme rejeté'


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ['get_student_name', 'get_tutor_name', 'rating', 'created_at']
    list_filter = ['rating', 'created_at']
    search_fields = ['student__email', 'student__first_name', 'tutor__email', 'tutor__first_name', 'comment']
    readonly_fields = ['created_at']
    list_per_page = 50
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Informations de l\'Avis', {
            'fields': ('tutor', 'student', 'rating')
        }),
        ('Contenu', {
            'fields': ('comment',)
        }),
        ('Métadonnées', {
            'fields': ('created_at',),
            'classes': ('collapse',)
        }),
    )
    
    def get_student_name(self, obj):
        return obj.student.get_full_name()
    get_student_name.short_description = 'Étudiant'
    get_student_name.admin_order_field = 'student__first_name'
    
    def get_tutor_name(self, obj):
        return obj.tutor.get_full_name()
    get_tutor_name.short_description = 'Tuteur'
    get_tutor_name.admin_order_field = 'tutor__first_name'

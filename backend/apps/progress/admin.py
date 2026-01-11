from django.contrib import admin
from .models import StudentProgress, ProgressMilestone, LearningGoal


@admin.register(StudentProgress)
class StudentProgressAdmin(admin.ModelAdmin):
    list_display = ['get_student_name', 'total_sessions_completed', 'total_hours_learned', 'get_subjects_preview', 'last_updated']
    list_filter = ['last_updated', 'created_at']
    search_fields = ['student__email', 'student__first_name', 'student__last_name', 'subjects_studied']
    readonly_fields = ['total_hours_learned', 'total_sessions_completed', 'subjects_studied', 'last_updated', 'created_at']
    list_per_page = 50
    
    fieldsets = (
        ('Étudiant', {
            'fields': ('student',)
        }),
        ('Statistiques de Progression', {
            'fields': ('total_sessions_completed', 'total_hours_learned', 'subjects_studied'),
            'description': 'Ces champs sont calculés automatiquement'
        }),
        ('Métadonnées', {
            'fields': ('last_updated', 'created_at'),
            'classes': ('collapse',)
        }),
    )
    
    def get_student_name(self, obj):
        return obj.student.get_full_name()
    get_student_name.short_description = 'Étudiant'
    get_student_name.admin_order_field = 'student__first_name'
    
    def get_subjects_preview(self, obj):
        subjects = obj.subjects_studied
        return subjects[:50] + '...' if len(subjects) > 50 else subjects
    get_subjects_preview.short_description = 'Matières'
    
    def has_add_permission(self, request):
        return False


@admin.register(ProgressMilestone)
class ProgressMilestoneAdmin(admin.ModelAdmin):
    list_display = ['get_student_name', 'title', 'sessions_count', 'hours_count', 'achieved_at']
    list_filter = ['achieved_at']
    search_fields = ['student__email', 'student__first_name', 'student__last_name', 'title', 'description']
    readonly_fields = ['achieved_at']
    list_per_page = 50
    date_hierarchy = 'achieved_at'
    
    fieldsets = (
        ('Étudiant', {
            'fields': ('student',)
        }),
        ('Détails du Jalon', {
            'fields': ('title', 'description')
        }),
        ('Déclencheurs', {
            'fields': ('sessions_count', 'hours_count'),
            'description': 'Critères pour atteindre ce jalon'
        }),
        ('Métadonnées', {
            'fields': ('achieved_at',),
            'classes': ('collapse',)
        }),
    )
    
    def get_student_name(self, obj):
        return obj.student.get_full_name()
    get_student_name.short_description = 'Étudiant'
    get_student_name.admin_order_field = 'student__first_name'


@admin.register(LearningGoal)
class LearningGoalAdmin(admin.ModelAdmin):
    list_display = ['get_student_name', 'title', 'target_date', 'is_completed', 'completed_date']
    list_filter = ['is_completed', 'target_date', 'created_at']
    search_fields = ['student__email', 'student__first_name', 'student__last_name', 'title', 'description']
    readonly_fields = ['created_at', 'updated_at']
    list_per_page = 50
    date_hierarchy = 'target_date'
    
    fieldsets = (
        ('Étudiant', {
            'fields': ('student',)
        }),
        ('Détails de l\'Objectif', {
            'fields': ('title', 'description', 'target_date')
        }),
        ('Statut de Complétion', {
            'fields': ('is_completed', 'completed_date')
        }),
        ('Métadonnées', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def get_student_name(self, obj):
        return obj.student.get_full_name()
    get_student_name.short_description = 'Étudiant'
    get_student_name.admin_order_field = 'student__first_name'
    
    actions = ['mark_as_completed', 'mark_as_incomplete']
    
    def mark_as_completed(self, request, queryset):
        from django.utils import timezone
        updated = queryset.update(is_completed=True, completed_date=timezone.now().date())
        self.message_user(request, f'{updated} objectif(s) marqué(s) comme complété(s)')
    mark_as_completed.short_description = 'Marquer comme complété'
    
    def mark_as_incomplete(self, request, queryset):
        updated = queryset.update(is_completed=False, completed_date=None)
        self.message_user(request, f'{updated} objectif(s) marqué(s) comme non complété(s)')
    mark_as_incomplete.short_description = 'Marquer comme non complété'

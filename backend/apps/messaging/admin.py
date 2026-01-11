from django.contrib import admin
from .models import Conversation, Message, Notification


@admin.register(Conversation)
class ConversationAdmin(admin.ModelAdmin):
    list_display = ['id', 'get_participants_list', 'created_at', 'updated_at']
    list_filter = ['created_at', 'updated_at']
    search_fields = ['participants__email', 'participants__first_name', 'participants__last_name']
    readonly_fields = ['created_at', 'updated_at']
    list_per_page = 50
    date_hierarchy = 'created_at'
    filter_horizontal = ['participants']
    
    def get_participants_list(self, obj):
        return ', '.join([p.get_full_name() for p in obj.participants.all()])
    get_participants_list.short_description = 'Participants'


@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display = ['id', 'get_sender_name', 'get_conversation_id', 'get_content_preview', 'is_read', 'created_at']
    list_filter = ['is_read', 'created_at']
    search_fields = ['sender__email', 'sender__first_name', 'content', 'conversation__id']
    readonly_fields = ['created_at', 'updated_at']
    list_per_page = 50
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Conversation', {
            'fields': ('conversation', 'sender')
        }),
        ('Contenu', {
            'fields': ('content', 'file')
        }),
        ('Statut', {
            'fields': ('is_read',)
        }),
        ('Métadonnées', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def get_sender_name(self, obj):
        return obj.sender.get_full_name()
    get_sender_name.short_description = 'Expéditeur'
    get_sender_name.admin_order_field = 'sender__first_name'
    
    def get_conversation_id(self, obj):
        return f"Conversation #{obj.conversation.id}"
    get_conversation_id.short_description = 'Conversation'
    
    def get_content_preview(self, obj):
        return obj.content[:50] + '...' if len(obj.content) > 50 else obj.content
    get_content_preview.short_description = 'Aperçu'
    
    actions = ['mark_as_read', 'mark_as_unread']
    
    def mark_as_read(self, request, queryset):
        updated = queryset.update(is_read=True)
        self.message_user(request, f'{updated} message(s) marqué(s) comme lu(s)')
    mark_as_read.short_description = 'Marquer comme lu'
    
    def mark_as_unread(self, request, queryset):
        updated = queryset.update(is_read=False)
        self.message_user(request, f'{updated} message(s) marqué(s) comme non lu(s)')
    mark_as_unread.short_description = 'Marquer comme non lu'


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ['id', 'get_user_name', 'notification_type', 'title', 'is_read', 'created_at']
    list_filter = ['notification_type', 'is_read', 'created_at']
    search_fields = ['user__email', 'user__first_name', 'title', 'content']
    readonly_fields = ['created_at']
    list_per_page = 50
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Utilisateur', {
            'fields': ('user',)
        }),
        ('Type & Contenu', {
            'fields': ('notification_type', 'title', 'content')
        }),
        ('Utilisateur Associé', {
            'fields': ('related_user',),
            'classes': ('collapse',)
        }),
        ('Statut', {
            'fields': ('is_read',)
        }),
        ('Métadonnées', {
            'fields': ('created_at',),
            'classes': ('collapse',)
        }),
    )
    
    def get_user_name(self, obj):
        return obj.user.get_full_name()
    get_user_name.short_description = 'Utilisateur'
    get_user_name.admin_order_field = 'user__first_name'
    
    actions = ['mark_as_read', 'mark_as_unread']
    
    def mark_as_read(self, request, queryset):
        updated = queryset.update(is_read=True)
        self.message_user(request, f'{updated} notification(s) marquée(s) comme lue(s)')
    mark_as_read.short_description = 'Marquer comme lu'
    
    def mark_as_unread(self, request, queryset):
        updated = queryset.update(is_read=False)
        self.message_user(request, f'{updated} notification(s) marquée(s) comme non lue(s)')
    mark_as_unread.short_description = 'Marquer comme non lu'

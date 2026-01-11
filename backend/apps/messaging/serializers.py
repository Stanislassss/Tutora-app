from rest_framework import serializers
from .models import Conversation, Message, Notification

class MessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source='sender.get_full_name', read_only=True)
    
    class Meta:
        model = Message
        fields = ['id', 'conversation', 'sender', 'sender_name', 'content', 'file', 'is_read', 'created_at']
        read_only_fields = ['id', 'is_read', 'created_at']


class ConversationSerializer(serializers.ModelSerializer):
    messages = MessageSerializer(many=True, read_only=True)
    last_message = serializers.SerializerMethodField()
    
    class Meta:
        model = Conversation
        fields = ['id', 'participants', 'last_message', 'messages', 'created_at', 'updated_at']
    
    def get_last_message(self, obj):
        last_msg = obj.messages.last()
        if last_msg:
            return MessageSerializer(last_msg).data
        return None


class NotificationSerializer(serializers.ModelSerializer):
    related_user_name = serializers.CharField(source='related_user.get_full_name', read_only=True)
    
    class Meta:
        model = Notification
        fields = [
            'id', 'notification_type', 'title', 'content', 'related_user',
            'related_user_name', 'is_read', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']

from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Subject, TutoringSession, StudyMaterial
from decimal import Decimal

User = get_user_model()

class SubjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subject
        fields = ['id', 'name', 'description']


class TutoringSessionSerializer(serializers.ModelSerializer):
    tutor_name = serializers.CharField(source='tutor.get_full_name', read_only=True)
    student_name = serializers.CharField(source='student.get_full_name', read_only=True)
    subject_name = serializers.CharField(source='subject.name', read_only=True, allow_null=True)
    
    class Meta:
        model = TutoringSession
        fields = [
            'id', 'tutor', 'tutor_name', 'student', 'student_name',
            'subject', 'subject_name', 'title', 'description',
            'scheduled_at', 'duration_minutes', 'status', 'rate', 'currency',
            'total_cost', 'meeting_url', 'notes', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'total_cost', 'created_at', 'updated_at']
    
    def validate(self, data):
        if 'tutor' in data:
            tutor = data['tutor']
            if tutor.user_type != 'tutor':
                raise serializers.ValidationError({'tutor': 'L\'utilisateur sélectionné n\'est pas un tuteur'})
            
            if 'rate' not in data or not data.get('rate'):
                if tutor.hourly_rate:
                    data['rate'] = tutor.hourly_rate
                    data['currency'] = tutor.currency
                else:
                    raise serializers.ValidationError({'rate': 'Le tuteur doit avoir un tarif horaire défini'})
        
        return data
    
    def create(self, validated_data):
        if 'rate' in validated_data and 'duration_minutes' in validated_data:
            rate = Decimal(str(validated_data['rate']))
            duration = Decimal(str(validated_data['duration_minutes']))
            validated_data['total_cost'] = (duration / Decimal('60')) * rate
        
        return super().create(validated_data)


class StudyMaterialSerializer(serializers.ModelSerializer):
    uploaded_by_name = serializers.CharField(source='uploaded_by.get_full_name', read_only=True)
    
    class Meta:
        model = StudyMaterial
        fields = [
            'id', 'session', 'title', 'material_type', 'description',
            'file', 'url', 'uploaded_by', 'uploaded_by_name', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']
    
    def validate(self, data):
        if not data.get('file') and not data.get('url'):
            raise serializers.ValidationError({
                'file': 'Vous devez fournir soit un fichier, soit une URL'
            })
        return data

class TutoringSessionDetailSerializer(serializers.ModelSerializer):
    """Detailed serializer with materials"""
    tutor_name = serializers.CharField(source='tutor.get_full_name', read_only=True)
    student_name = serializers.CharField(source='student.get_full_name', read_only=True)
    subject_name = serializers.CharField(source='subject.name', read_only=True, allow_null=True)
    materials = StudyMaterialSerializer(many=True, read_only=True)
    
    class Meta:
        model = TutoringSession
        fields = [
            'id', 'tutor', 'tutor_name', 'student', 'student_name',
            'subject', 'subject_name', 'title', 'description',
            'scheduled_at', 'duration_minutes', 'status', 'rate', 'currency',
            'total_cost', 'meeting_url', 'notes', 'materials', 'created_at', 'updated_at'
        ]

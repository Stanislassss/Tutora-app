from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from .models import Qualification, Review

User = get_user_model()

class UserRegistrationSerializer(serializers.ModelSerializer):
    """Serializer for user registration"""
    password = serializers.CharField(
        write_only=True,
        min_length=8,
        help_text="Le mot de passe doit contenir au moins 8 caractères"
    )
    password_confirm = serializers.CharField(write_only=True)
    
    class Meta:
        model = User
        fields = [
            'email', 'password', 'password_confirm', 'first_name',
            'last_name', 'user_type', 'phone_number', 'hourly_rate', 'currency'
        ]
    
    def validate(self, data):
        if data['password'] != data.pop('password_confirm'):
            raise serializers.ValidationError({'password': 'Les mots de passe ne correspondent pas'})
        
        if data.get('user_type') == 'tutor':
            if not data.get('hourly_rate'):
                raise serializers.ValidationError({'hourly_rate': 'Le tarif horaire est requis pour les tuteurs'})
            if data.get('hourly_rate') <= 0:
                raise serializers.ValidationError({'hourly_rate': 'Le tarif horaire doit être supérieur à zéro'})
        
        return data
    
    def create(self, validated_data):
        full_name = f"{validated_data.get('first_name', '')} {validated_data.get('last_name', '')}".strip()
        
        user = User.objects.create(
            email=validated_data['email'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            user_type=validated_data.get('user_type', 'student'),
            phone_number=validated_data.get('phone_number', ''),
            hourly_rate=validated_data.get('hourly_rate'),
            currency=validated_data.get('currency', 'XAF'),
        )
        user.set_password(validated_data['password'])
        user.save()
        return user


class UserProfileSerializer(serializers.ModelSerializer):
    """Serializer for user profiles"""
    qualifications = serializers.SerializerMethodField()
    average_rating = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = [
            'id', 'email', 'first_name', 'last_name', 'user_type',
            'phone_number', 'profile_picture', 'bio', 'specializations',
            'hourly_rate', 'currency', 'is_verified', 'rating', 'total_sessions',
            'qualifications', 'average_rating', 'created_at'
        ]
        read_only_fields = ['id', 'rating', 'total_sessions', 'created_at']
    
    def get_qualifications(self, obj):
        if obj.user_type == 'tutor':
            quals = obj.qualifications.all()
            return QualificationSerializer(quals, many=True).data
        return []
    
    def get_average_rating(self, obj):
        if obj.user_type == 'tutor':
            reviews = obj.reviews_received.all()
            if reviews.exists():
                return sum(r.rating for r in reviews) / reviews.count()
        return 0


class QualificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Qualification
        fields = ['id', 'title', 'certificate', 'verification_status', 'created_at']


class ReviewSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.get_full_name', read_only=True)
    
    class Meta:
        model = Review
        fields = ['id', 'tutor', 'student', 'student_name', 'rating', 'comment', 'created_at']
        read_only_fields = ['id', 'created_at']


class TutorListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for tutor listings"""
    average_rating = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = [
            'id', 'email', 'first_name', 'last_name', 'profile_picture',
            'bio', 'specializations', 'hourly_rate', 'currency', 'is_verified',
            'total_sessions', 'average_rating'
        ]
    
    def get_average_rating(self, obj):
        reviews = obj.reviews_received.all()
        if reviews.exists():
            return sum(r.rating for r in reviews) / reviews.count()
        return 0

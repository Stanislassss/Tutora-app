from rest_framework import serializers
from .models import StudentProgress, ProgressMilestone, LearningGoal

class StudentProgressSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentProgress
        fields = [
            'id', 'student', 'total_hours_learned', 'total_sessions_completed',
            'subjects_studied', 'last_updated', 'created_at'
        ]
        read_only_fields = ['id', 'last_updated', 'created_at']


class ProgressMilestoneSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProgressMilestone
        fields = [
            'id', 'student', 'title', 'description', 'sessions_count',
            'hours_count', 'achieved_at'
        ]
        read_only_fields = ['id', 'achieved_at']


class LearningGoalSerializer(serializers.ModelSerializer):
    class Meta:
        model = LearningGoal
        fields = [
            'id', 'student', 'title', 'description', 'target_date',
            'is_completed', 'completed_date', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

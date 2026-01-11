from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import StudentProgress, ProgressMilestone, LearningGoal
from .serializers import (
    StudentProgressSerializer, ProgressMilestoneSerializer,
    LearningGoalSerializer
)

class StudentProgressViewSet(viewsets.ViewSet):
    """API endpoints for student progress tracking"""
    permission_classes = [permissions.IsAuthenticated]
    
    def list(self, request):
        """Get current user's progress"""
        try:
            progress = StudentProgress.objects.get(student=request.user)
            progress.update_progress()
            serializer = StudentProgressSerializer(progress)
            return Response(serializer.data)
        except StudentProgress.DoesNotExist:
            return Response(
                {'error': 'Progress not found'},
                status=status.HTTP_404_NOT_FOUND
            )
    
    @action(detail=False, methods=['post'])
    def refresh(self, request):
        """Refresh and update progress"""
        try:
            progress = StudentProgress.objects.get(student=request.user)
            progress.update_progress()
            serializer = StudentProgressSerializer(progress)
            return Response(serializer.data)
        except StudentProgress.DoesNotExist:
            progress = StudentProgress.objects.create(student=request.user)
            progress.update_progress()
            serializer = StudentProgressSerializer(progress)
            return Response(serializer.data, status=status.HTTP_201_CREATED)


class ProgressMilestoneViewSet(viewsets.ModelViewSet):
    """API endpoints for progress milestones"""
    serializer_class = ProgressMilestoneSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return ProgressMilestone.objects.filter(student=self.request.user)


class LearningGoalViewSet(viewsets.ModelViewSet):
    """API endpoints for learning goals"""
    serializer_class = LearningGoalSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return LearningGoal.objects.filter(student=self.request.user)
    
    def create(self, request, *args, **kwargs):
        """Create a new learning goal"""
        data = request.data.copy()
        data['student'] = request.user.id
        
        serializer = self.get_serializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['post'])
    def mark_completed(self, request, pk=None):
        """Mark a learning goal as completed"""
        goal = self.get_object()
        from datetime import date
        goal.is_completed = True
        goal.completed_date = date.today()
        goal.save()
        
        serializer = self.get_serializer(goal)
        return Response(serializer.data)

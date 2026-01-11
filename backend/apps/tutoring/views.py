from rest_framework import viewsets, status, permissions, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from django.db.models import Q
from .models import Subject, TutoringSession, StudyMaterial
from .serializers import (
    SubjectSerializer, TutoringSessionSerializer,
    StudyMaterialSerializer, TutoringSessionDetailSerializer
)

class SubjectViewSet(viewsets.ReadOnlyModelViewSet):
    """API endpoints for subjects"""
    queryset = Subject.objects.all()
    serializer_class = SubjectSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'description']


class TutoringSessionViewSet(viewsets.ModelViewSet):
    """API endpoints for tutoring sessions"""
    serializer_class = TutoringSessionSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'subject__name']
    ordering_fields = ['scheduled_at', 'created_at']
    
    def get_queryset(self):
        user = self.request.user
        if user.user_type == 'tutor':
            return TutoringSession.objects.filter(tutor=user).select_related('student', 'subject')
        else:
            return TutoringSession.objects.filter(student=user).select_related('tutor', 'subject')
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return TutoringSessionDetailSerializer
        return TutoringSessionSerializer
    
    def create(self, request, *args, **kwargs):
        """Create a new tutoring session"""
        if request.user.user_type != 'student':
            return Response(
                {'error': 'Seuls les étudiants peuvent réserver des séances'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        data = request.data.copy()
        data['student'] = request.user.id
        
        try:
            from django.contrib.auth import get_user_model
            User = get_user_model()
            tutor = User.objects.get(id=data.get('tutor'))
            
            if tutor.user_type != 'tutor':
                return Response(
                    {'error': 'L\'utilisateur sélectionné n\'est pas un tuteur'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Set rate and currency from tutor
            if not data.get('rate'):
                data['rate'] = tutor.hourly_rate
                data['currency'] = tutor.currency
                
        except User.DoesNotExist:
            return Response(
                {'error': 'Tuteur introuvable'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = self.get_serializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['get'])
    def my_sessions(self, request):
        """Get all sessions for current user"""
        queryset = self.get_queryset()
        status_filter = request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        """Cancel a tutoring session"""
        session = self.get_object()
        
        if session.status == 'completed':
            return Response(
                {'error': 'Cannot cancel a completed session'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        session.status = 'cancelled'
        session.save()
        
        serializer = self.get_serializer(session)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        """Mark session as completed"""
        session = self.get_object()
        
        if request.user not in [session.tutor, session.student]:
            return Response(
                {'error': 'Unauthorized'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        session.status = 'completed'
        session.save()
        
        serializer = self.get_serializer(session)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def start(self, request, pk=None):
        """Start an ongoing session"""
        session = self.get_object()
        
        if session.status != 'scheduled':
            return Response(
                {'error': 'Session is not scheduled'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        session.status = 'ongoing'
        session.save()
        
        serializer = self.get_serializer(session)
        return Response(serializer.data)


class StudyMaterialViewSet(viewsets.ModelViewSet):
    """API endpoints for study materials"""
    serializer_class = StudyMaterialSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        session_id = self.request.query_params.get('session_id')
        if session_id:
            return StudyMaterial.objects.filter(session_id=session_id)
        return StudyMaterial.objects.all()
    
    def create(self, request, *args, **kwargs):
        """Upload study material"""
        data = request.data.copy()
        data['uploaded_by'] = request.user.id
        
        serializer = self.get_serializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

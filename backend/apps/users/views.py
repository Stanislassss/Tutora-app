from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from .serializers import (
    UserRegistrationSerializer, UserProfileSerializer,
    ReviewSerializer, TutorListSerializer
)
from .models import Review

User = get_user_model()

class UserViewSet(viewsets.ModelViewSet):
    """
    API endpoints for user management
    """
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        if self.request.user.user_type == 'tutor':
            return User.objects.filter(user_type='tutor')
        return User.objects.all()
    
    @action(detail=False, methods=['post'], permission_classes=[permissions.AllowAny])
    def register(self, request):
        """Register a new user"""
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            return Response(
                {'message': 'User created successfully', 'user_id': user.id},
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['get'])
    def me(self, request):
        """Get current user profile"""
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)
    
    @action(detail=False, methods=['put'])
    def update_profile(self, request):
        """Update current user profile"""
        serializer = self.get_serializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['get'])
    def tutors(self, request):
        """List all tutors"""
        tutors = User.objects.filter(user_type='tutor', is_verified=True)
        
        # Filtering by specialization
        specialization = request.query_params.get('specialization')
        if specialization:
            tutors = tutors.filter(specializations__icontains=specialization)
        
        serializer = TutorListSerializer(tutors, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def add_review(self, request, pk=None):
        """Add a review to a tutor"""
        tutor = self.get_object()
        
        if tutor.user_type != 'tutor':
            return Response(
                {'error': 'Can only review tutors'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            # Check if review already exists
            existing_review = Review.objects.get(tutor=tutor, student=request.user)
            existing_review.delete()
        except Review.DoesNotExist:
            pass
        
        serializer = ReviewSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(tutor=tutor, student=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['get'])
    def reviews(self, request, pk=None):
        """Get reviews for a tutor"""
        tutor = self.get_object()
        reviews = tutor.reviews_received.all()
        serializer = ReviewSerializer(reviews, many=True)
        return Response(serializer.data)

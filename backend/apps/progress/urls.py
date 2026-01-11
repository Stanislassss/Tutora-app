from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    StudentProgressViewSet, ProgressMilestoneViewSet,
    LearningGoalViewSet
)

router = DefaultRouter()
router.register(r'progress', StudentProgressViewSet, basename='progress')
router.register(r'milestones', ProgressMilestoneViewSet, basename='milestone')
router.register(r'goals', LearningGoalViewSet, basename='goal')

urlpatterns = [
    path('', include(router.urls)),
]

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import SubjectViewSet, TutoringSessionViewSet, StudyMaterialViewSet

router = DefaultRouter()
router.register(r'subjects', SubjectViewSet, basename='subject')
router.register(r'sessions', TutoringSessionViewSet, basename='session')
router.register(r'materials', StudyMaterialViewSet, basename='material')

urlpatterns = [
    path('', include(router.urls)),
]

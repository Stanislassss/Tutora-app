from rest_framework import permissions

class IsStudent(permissions.BasePermission):
    """Permission to check if user is a student"""
    def has_permission(self, request, view):
        return request.user and request.user.user_type == 'student'


class IsTutor(permissions.BasePermission):
    """Permission to check if user is a tutor"""
    def has_permission(self, request, view):
        return request.user and request.user.user_type == 'tutor'


class IsOwnerOrReadOnly(permissions.BasePermission):
    """Only allow owners of an object to edit it"""
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.user == request.user or obj.owner == request.user

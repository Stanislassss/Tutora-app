from rest_framework import status
from rest_framework.response import Response

class CreateOnlyOnce(object):
    """
    Mixin to ensure a model instance can only be created once per user
    """
    def create(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        if queryset.exists():
            return Response(
                {'error': 'Only one instance allowed'},
                status=status.HTTP_400_BAD_REQUEST
            )
        return super().create(request, *args, **kwargs)

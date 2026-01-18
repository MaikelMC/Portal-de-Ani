from rest_framework import permissions


class IsAdminOrDependiente(permissions.BasePermission):
    """
    Permiso personalizado que permite acceso solo a Admin y Dependiente
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        return request.user.role in ['ADMIN', 'DEPENDIENTE']


class IsAdminOnly(permissions.BasePermission):
    """
    Permiso personalizado que permite acceso solo a Admin
    """
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        return request.user.role == 'ADMIN'


class IsAdminOrDependienteOrReadOnly(permissions.BasePermission):
    """
    Permiso que permite lectura a todos, pero escritura solo a Admin y Dependiente
    """
    
    def has_permission(self, request, view):
        # Permitir métodos de solo lectura a todos
        if request.method in permissions.SAFE_METHODS:
            return True
        
        # Métodos de escritura requieren autenticación y rol específico
        if not request.user.is_authenticated:
            return False
        return request.user.role in ['ADMIN', 'DEPENDIENTE']

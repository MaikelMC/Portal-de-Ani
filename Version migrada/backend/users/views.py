from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from .models import User, ActivityLog, SiteSettings
from .serializers import (
    UserSerializer,
    RegisterSerializer,
    ChangePasswordSerializer,
    AdminUserSerializer,
    ActivityLogSerializer,
    SiteSettingsSerializer,
)


class RegisterView(generics.CreateAPIView):
    """Vista para registro de nuevos usuarios"""
    queryset = User.objects.all()
    permission_classes = [AllowAny]
    serializer_class = RegisterSerializer


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    """Vista para login con JWT"""
    username = request.data.get('username')
    password = request.data.get('password')
    
    if not username or not password:
        return Response(
            {'error': 'Por favor proporcione usuario y contraseña'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    user = authenticate(username=username, password=password)
    
    if user is not None:
        refresh = RefreshToken.for_user(user)
        user_data = UserSerializer(user).data
        # Registrar traza de login
        try:
            ip = request.META.get('HTTP_X_FORWARDED_FOR', request.META.get('REMOTE_ADDR'))
            ua = request.META.get('HTTP_USER_AGENT', '')
            ActivityLog.objects.create(user=user, action='login', ip_address=ip, user_agent=ua)
        except Exception:
            pass
        
        return Response({
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'user': user_data
        })
    
    return Response(
        {'error': 'Credenciales inválidas'},
        status=status.HTTP_401_UNAUTHORIZED
    )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def profile_view(request):
    """Vista para obtener el perfil del usuario autenticado"""
    serializer = UserSerializer(request.user)
    return Response(serializer.data)


@api_view(['PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def update_profile_view(request):
    """Vista para actualizar el perfil del usuario"""
    serializer = UserSerializer(request.user, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password_view(request):
    """Vista para cambiar contraseña"""
    serializer = ChangePasswordSerializer(data=request.data)
    
    if serializer.is_valid():
        user = request.user
        
        if not user.check_password(serializer.data.get('old_password')):
            return Response(
                {'old_password': 'Contraseña incorrecta'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        user.set_password(serializer.data.get('new_password'))
        user.save()
        
        return Response({'message': 'Contraseña actualizada exitosamente'})
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_users_list(request):
    """Listar todos los usuarios (solo admin)."""
    users = User.objects.all()
    serializer = AdminUserSerializer(users, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_user_detail(request, user_id):
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({'error': 'Usuario no encontrado'}, status=status.HTTP_404_NOT_FOUND)

    serializer = AdminUserSerializer(user)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAdminUser])
def assign_role(request, user_id):
    """Asignar rol a un usuario (ej. DEPENDIENTE) - solo admin."""
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({'error': 'Usuario no encontrado'}, status=status.HTTP_404_NOT_FOUND)

    role = request.data.get('role')
    valid_roles = [r[0] for r in User.ROLE_CHOICES]
    if role not in valid_roles:
        return Response({'error': 'Rol inválido'}, status=status.HTTP_400_BAD_REQUEST)

    user.role = role
    user.save()
    try:
        ip = request.META.get('HTTP_X_FORWARDED_FOR', request.META.get('REMOTE_ADDR'))
        ua = request.META.get('HTTP_USER_AGENT', '')
        ActivityLog.objects.create(user=request.user, action=f'assign_role:{role}', ip_address=ip, user_agent=ua, metadata={'target_user': user.id})
    except Exception:
        pass
    serializer = AdminUserSerializer(user)
    return Response({'mensaje': 'Rol actualizado', 'usuario': serializer.data})


@api_view(['POST'])
@permission_classes([IsAdminUser])
def toggle_user_active(request, user_id):
    """Activar/desactivar usuario (admin)."""
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({'error': 'Usuario no encontrado'}, status=status.HTTP_404_NOT_FOUND)

    activo = request.data.get('is_active')
    if activo is None:
        return Response({'error': 'Parametro is_active requerido'}, status=status.HTTP_400_BAD_REQUEST)

    user.is_active = bool(activo)
    user.save()
    try:
        ip = request.META.get('HTTP_X_FORWARDED_FOR', request.META.get('REMOTE_ADDR'))
        ua = request.META.get('HTTP_USER_AGENT', '')
        ActivityLog.objects.create(user=request.user, action=f'set_active:{user.is_active}', ip_address=ip, user_agent=ua, metadata={'target_user': user.id})
    except Exception:
        pass
    serializer = AdminUserSerializer(user)
    return Response({'mensaje': 'Estado actualizado', 'usuario': serializer.data})


@api_view(['GET'])
@permission_classes([IsAdminUser])
def activity_logs_list(request):
    """Listar trazas/actividad. Filtrable por usuario, action, fechas."""
    qs = ActivityLog.objects.all()
    user_id = request.query_params.get('user_id')
    action = request.query_params.get('action')
    date_from = request.query_params.get('date_from')
    date_to = request.query_params.get('date_to')

    if user_id:
        qs = qs.filter(user_id=user_id)
    if action:
        qs = qs.filter(action__icontains=action)
    if date_from:
        qs = qs.filter(timestamp__date__gte=date_from)
    if date_to:
        qs = qs.filter(timestamp__date__lte=date_to)

    serializer = ActivityLogSerializer(qs, many=True)
    return Response(serializer.data)


@api_view(['GET', 'PUT'])
@permission_classes([IsAdminUser])
def site_settings_view(request):
    """Obtener o actualizar la configuración del sitio (contacto)."""
    settings = SiteSettings.objects.first()
    if request.method == 'GET':
        if not settings:
            return Response({}, status=status.HTTP_200_OK)
        serializer = SiteSettingsSerializer(settings)
        return Response(serializer.data)

    # PUT
    if not settings:
        settings = SiteSettings.objects.create()

    serializer = SiteSettingsSerializer(settings, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

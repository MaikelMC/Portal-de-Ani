from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from datetime import date, datetime, timedelta, time

from .models import Reservacion, Mesa, DisponibilidadRestaurante, FechaEspecial
from .serializers import (
    ReservacionSerializer,
    ReservacionCreateSerializer,
    ReservacionUpdateSerializer,
    ReservacionCancelSerializer,
    MesaSerializer,
    DisponibilidadSerializer,
    FechaEspecialSerializer,
    HorariosDisponiblesSerializer
)


class IsClienteOrAdmin(permissions.BasePermission):
    """Permiso: usuario debe ser Cliente o Admin"""
    
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated


class ReservacionViewSet(viewsets.ModelViewSet):
    """ViewSet para gestionar reservaciones"""
    
    permission_classes = [IsClienteOrAdmin]
    
    def get_queryset(self):
        """Filtrar reservaciones según el usuario"""
        user = self.request.user
        
        if user.is_staff or user.is_superuser:
            return Reservacion.objects.all().order_by('-fecha_reservacion')
        
        return Reservacion.objects.filter(usuario=user).order_by('-fecha_reservacion')
    
    def get_serializer_class(self):
        """Usar serializers diferentes según la acción"""
        if self.action == 'create':
            return ReservacionCreateSerializer
        elif self.action in ['update', 'partial_update']:
            return ReservacionUpdateSerializer
        elif self.action == 'cancel':
            return ReservacionCancelSerializer
        
        return ReservacionSerializer
    
    def create(self, request, *args, **kwargs):
        """Crear una nueva reservación"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        try:
            reservacion = serializer.save()
            
            # Retornar la reservación creada con detalle completo
            output_serializer = ReservacionSerializer(reservacion)
            return Response(
                output_serializer.data,
                status=status.HTTP_201_CREATED
            )
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    def retrieve(self, request, *args, **kwargs):
        """Obtener detalle de una reservación específica"""
        instance = self.get_object()
        
        # Verificar permisos
        if instance.usuario != request.user and not request.user.is_staff:
            return Response(
                {'error': 'No tienes permiso para ver esta reservación'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = self.get_serializer(instance)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def mis_reservaciones(self, request):
        """Endpoint: GET /api/reservaciones/reservaciones/mis_reservaciones/ - Ver mis reservaciones"""
        queryset = self.get_queryset()
        estado = request.query_params.get('estado', None)
        
        if estado:
            queryset = queryset.filter(estado=estado)
        
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def proximas(self, request):
        """Endpoint: GET /api/reservaciones/reservaciones/proximas/ - Mis próximas reservaciones"""
        hoy = date.today()
        queryset = self.get_queryset().filter(
            fecha_reservacion__gte=hoy,
            estado__in=['PENDIENTE', 'CONFIRMADA']
        ).order_by('fecha_reservacion', 'hora_reservacion')[:5]
        
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'], permission_classes=[IsClienteOrAdmin])
    def cancel(self, request, pk=None):
        """Endpoint: POST /api/reservaciones/reservaciones/{id}/cancel/ - Cancelar reservación"""
        reservacion = self.get_object()
        
        # Verificar permisos
        if reservacion.usuario != request.user and not request.user.is_staff:
            return Response(
                {'error': 'No tienes permiso para cancelar esta reservación'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Verificar si se puede cancelar
        if reservacion.estado in ['COMPLETADA', 'CANCELADA']:
            return Response(
                {'error': f'No se puede cancelar una reservación {reservacion.get_estado_display().lower()}'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        reservacion.estado = 'CANCELADA'
        razon = serializer.validated_data.get('razon', '')
        if razon:
            reservacion.notas_internas += f"\nCancelada: {razon} ({request.user.get_full_name() or request.user.username})"
        reservacion.save()
        
        output_serializer = ReservacionSerializer(reservacion)
        return Response(
            {
                'mensaje': 'Reservación cancelada exitosamente',
                'reservacion': output_serializer.data
            },
            status=status.HTTP_200_OK
        )

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def update_status(self, request, pk=None):
        """Endpoint: POST /api/reservaciones/reservaciones/{id}/update_status/ - Actualizar estado (Admin)"""
        reservacion = self.get_object()

        nuevo_estado = request.data.get('estado')
        if not nuevo_estado:
            return Response({'error': 'Parametro estado requerido'}, status=status.HTTP_400_BAD_REQUEST)

        valid_states = [s[0] for s in Reservacion.ESTADO_CHOICES]
        if nuevo_estado not in valid_states:
            return Response({'error': 'Estado inválido'}, status=status.HTTP_400_BAD_REQUEST)

        # Permitir actualización de notas internas y número de mesa
        if 'notas_internas' in request.data:
            reservacion.notas_internas = request.data.get('notas_internas')
        if 'numero_mesa' in request.data:
            reservacion.numero_mesa = request.data.get('numero_mesa')

        reservacion.estado = nuevo_estado
        reservacion.save()

        serializer = ReservacionSerializer(reservacion)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    @action(detail=False, methods=['get'])
    def horarios_disponibles(self, request):
        """Endpoint: GET /api/reservaciones/reservaciones/horarios_disponibles/?fecha=YYYY-MM-DD - Horarios disponibles"""
        fecha_str = request.query_params.get('fecha', None)
        
        if not fecha_str:
            return Response(
                {'error': 'Parámetro "fecha" requerido (YYYY-MM-DD)'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            fecha = datetime.strptime(fecha_str, '%Y-%m-%d').date()
        except ValueError:
            return Response(
                {'error': 'Formato de fecha inválido. Usa YYYY-MM-DD'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Obtener horarios disponibles
        horarios = self._obtener_horarios_disponibles(fecha)
        
        return Response({
            'fecha': fecha,
            'horarios': horarios
        })
    
    def _obtener_horarios_disponibles(self, fecha):
        """Obtener horarios disponibles para una fecha específica"""
        # Verificar si es fecha especial (cerrado)
        fecha_especial = FechaEspecial.objects.filter(fecha=fecha, tipo='CERRADO').first()
        if fecha_especial:
            return []
        
        # Obtener horarios especiales
        fecha_especial = FechaEspecial.objects.filter(fecha=fecha, tipo='HORARIO_ESPECIAL').first()
        if fecha_especial:
            hora_apertura = fecha_especial.hora_apertura
            hora_cierre = fecha_especial.hora_cierre
        else:
            # Obtener horario normal del día
            disponibilidad = DisponibilidadRestaurante.objects.filter(
                dia_semana=fecha.weekday()
            ).first()
            
            if not disponibilidad or not disponibilidad.abierto:
                return []
            
            hora_apertura = disponibilidad.hora_apertura
            hora_cierre = disponibilidad.hora_cierre
        
        # Generar horarios disponibles (cada 30 minutos)
        horarios = []
        hora_actual = datetime.combine(fecha, hora_apertura)
        hora_cierre_dt = datetime.combine(fecha, hora_cierre)
        
        while hora_actual <= hora_cierre_dt - timedelta(minutes=30):
            horarios.append(hora_actual.time())
            hora_actual += timedelta(minutes=30)
        
        return [str(h) for h in horarios]


class MesaViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet de solo lectura para mesas"""
    
    queryset = Mesa.objects.all().order_by('numero_mesa')
    serializer_class = MesaSerializer
    permission_classes = [permissions.IsAuthenticated]


class DisponibilidadViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet de solo lectura para disponibilidad del restaurante"""
    
    queryset = DisponibilidadRestaurante.objects.all()
    serializer_class = DisponibilidadSerializer
    permission_classes = [permissions.AllowAny]


class FechaEspecialViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet de solo lectura para fechas especiales"""
    
    queryset = FechaEspecial.objects.all()
    serializer_class = FechaEspecialSerializer
    permission_classes = [permissions.AllowAny]
    
    @action(detail=False, methods=['get'])
    def proximas(self, request):
        """Obtener próximas fechas especiales"""
        hoy = date.today()
        queryset = self.get_queryset().filter(
            fecha__gte=hoy
        ).order_by('fecha')[:10]
        
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

from rest_framework import viewsets, status, permissions, serializers
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.exceptions import ValidationError, NotFound
from django.utils import timezone
from django.db.models import Q

from .models import Order, OrderItem, DeliveryTracking
from .serializers import (
    OrderListSerializer,
    OrderDetailSerializer,
    OrderCreateSerializer,
    OrderUpdateStatusSerializer,
    OrderCancelSerializer,
    OrderItemSerializer,
    DeliveryTrackingSerializer
)


class IsClienteOrAdmin(permissions.BasePermission):
    """Permiso: usuario debe ser Cliente o Admin"""
    
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated


class IsAdminOrReadOnly(permissions.BasePermission):
    """Permiso: solo admin puede crear/editar, pero todos pueden ver"""
    
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated
    
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return obj.usuario == request.user or request.user.is_staff
        return request.user.is_staff


class OrderViewSet(viewsets.ModelViewSet):
    """ViewSet para gestionar órdenes de entrega"""
    
    permission_classes = [IsClienteOrAdmin]
    
    def get_queryset(self):
        """Filtrar órdenes según el usuario"""
        user = self.request.user
        
        if user.is_staff or user.is_superuser:
            return Order.objects.all().order_by('-fecha_creacion')

        # Para usuarios normales, retornar solo órdenes visibles (no canceladas)
        return Order.objects.filter(usuario=user, visible=True).order_by('-fecha_creacion')
    
    def get_object(self):
        """Permite buscar por id_pedido además de pk"""
        queryset = self.get_queryset()
        pk = self.kwargs.get(self.lookup_field, None)
        
        # Intentar buscar por id_pedido primero (es más común que el usuario use esto)
        try:
            return queryset.get(id_pedido=pk)
        except Order.DoesNotExist:
            pass
        
        # Si no encuentra por id_pedido, buscar por pk (id numérico)
        try:
            return queryset.get(pk=pk)
        except Order.DoesNotExist:
            raise NotFound("Orden no encontrada")
    
    def get_serializer_class(self):
        """Usar serializers diferentes según la acción"""
        if self.action == 'create':
            return OrderCreateSerializer
        elif self.action in ['retrieve', 'get_order_detail']:
            return OrderDetailSerializer
        elif self.action in ['update_status', 'partial_update']:
            return OrderUpdateStatusSerializer
        elif self.action == 'cancel':
            return OrderCancelSerializer
        
        return OrderListSerializer
    
    def create(self, request, *args, **kwargs):
        """Crear una nueva orden desde el carrito"""
        print(f"\n{'='*50}")
        print(f"🔵 POST /pedidos/ordenes/")
        print(f"Usuario: {request.user}")
        print(f"Datos recibidos: {request.data}")
        print(f"{'='*50}\n")
        
        serializer = self.get_serializer(data=request.data)
        
        try:
            serializer.is_valid(raise_exception=True)
        except serializers.ValidationError as e:
            print(f"❌ Error de validación: {e.detail}")
            return Response(
                {'errors': e.detail if hasattr(e, 'detail') else str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            orden = serializer.save()
            
            # Retornar la orden creada con detalle completo
            output_serializer = OrderDetailSerializer(orden)
            print(f"✅ Orden creada: {orden.id_pedido}")
            return Response(
                output_serializer.data,
                status=status.HTTP_201_CREATED
            )
        except Exception as e:
            print(f"❌ Error al crear orden: {str(e)}")
            import traceback
            traceback.print_exc()
            return Response(
                {'error': f'Error al procesar la orden: {str(e)}'},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    def list(self, request, *args, **kwargs):
        """Listar órdenes del usuario"""
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    def retrieve(self, request, *args, **kwargs):
        """Obtener detalle de una orden específica"""
        instance = self.get_object()
        
        # Verificar permisos
        if instance.usuario != request.user and not request.user.is_staff:
            return Response(
                {'error': 'No tienes permiso para ver esta orden'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = self.get_serializer(instance)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def mis_ordenes(self, request):
        """Endpoint: GET /api/ordenes/mis_ordenes/ - Ver mis órdenes"""
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'], permission_classes=[IsClienteOrAdmin])
    def cancel(self, request, pk=None):
        """Endpoint: POST /api/ordenes/{id}/cancel/ - Cancelar orden"""
        orden = self.get_object()
        
        # Verificar permisos
        if orden.usuario != request.user and not request.user.is_staff:
            return Response(
                {'error': 'No tienes permiso para cancelar esta orden'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        # No permitir cancelar si ya fue recibido
        if orden.estado == 'RECIBIDO':
            return Response(
                {'error': f'No se puede cancelar una orden {orden.get_estado_display().lower()}'},
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # Ocultar la orden al usuario y guardar la traza en notas internas para admins
        razon = serializer.validated_data.get('razon', '') or ''
        orden.visible = False
        orden.notas_internas += f"\nCancelada (oculta para usuario): {razon} - por {request.user.get_full_name() or request.user.username} el {timezone.now().strftime('%d/%m/%Y %H:%M')}"
        orden.save()
        
        output_serializer = OrderDetailSerializer(orden)
        return Response(
            {
                'mensaje': 'Orden cancelada exitosamente',
                'orden': output_serializer.data
            },
            status=status.HTTP_200_OK
        )
    
    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def update_status(self, request, pk=None):
        """Endpoint: POST /api/ordenes/{id}/update_status/ - Actualizar estado (Admin)"""
        orden = self.get_object()
        
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        nuevo_estado = serializer.validated_data.get('estado')
        
        # Validar transiciones de estado
        # Estados simplificados: ENVIADO -> RECIBIDO
        transiciones_validas = {
            'ENVIADO': ['RECIBIDO'],
            'RECIBIDO': []
        }

        if nuevo_estado not in transiciones_validas.get(orden.estado, []):
            return Response(
                {
                    'error': f'No se puede cambiar de {orden.get_estado_display().lower()} a {dict(Order.ESTADO_CHOICES).get(nuevo_estado, nuevo_estado).lower()}',
                    'transiciones_validas': transiciones_validas.get(orden.estado, [])
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Actualizar orden
        orden.estado = nuevo_estado
        orden.notas_internas += f"\nEstado actualizado a {dict(Order.ESTADO_CHOICES)[nuevo_estado]} por {request.user.get_full_name() or request.user.username} el {timezone.now().strftime('%d/%m/%Y %H:%M')}"
        
        if 'notas_internas' in serializer.validated_data:
            orden.notas_internas = serializer.validated_data['notas_internas']
        
        if 'fecha_entrega_estimada' in serializer.validated_data:
            orden.fecha_entrega_estimada = serializer.validated_data['fecha_entrega_estimada']
        
        orden.save()
        
        output_serializer = OrderDetailSerializer(orden)
        return Response(output_serializer.data, status=status.HTTP_200_OK)
    
    @action(detail=True, methods=['get'])
    def tracking(self, request, pk=None):
        """Endpoint: GET /api/ordenes/{id}/tracking/ - Ver rastreo de orden"""
        orden = self.get_object()
        
        if orden.usuario != request.user and not request.user.is_staff:
            return Response(
                {'error': 'No tienes permiso para ver esta información'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        tracking = orden.tracking
        if not tracking:
            return Response(
                {'mensaje': 'El rastreo aún no está disponible'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = DeliveryTrackingSerializer(tracking)
        return Response(serializer.data)


class OrderItemViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet de solo lectura para items de órdenes"""
    
    permission_classes = [IsClienteOrAdmin]
    serializer_class = OrderItemSerializer
    
    def get_queryset(self):
        """Obtener items de las órdenes del usuario"""
        user = self.request.user
        
        if user.is_staff or user.is_superuser:
            return OrderItem.objects.all()
        
        return OrderItem.objects.filter(order__usuario=user)


class DeliveryTrackingViewSet(viewsets.ViewSet):
    """ViewSet para rastreo de entregas (actualizable solo por admin)"""
    
    permission_classes = [permissions.IsAdminUser]
    
    def update_tracking(self, request, order_id):
        """Actualizar información de rastreo de una orden"""
        try:
            orden = Order.objects.get(id=order_id)
        except Order.DoesNotExist:
            return Response(
                {'error': 'Orden no encontrada'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Obtener o crear tracking
        tracking, created = DeliveryTracking.objects.get_or_create(order=orden)
        
        # Actualizar datos
        data = request.data
        if 'latitud' in data:
            tracking.latitud = data['latitud']
        if 'longitud' in data:
            tracking.longitud = data['longitud']
        if 'repartidor_nombre' in data:
            tracking.repartidor_nombre = data['repartidor_nombre']
        if 'repartidor_telefono' in data:
            tracking.repartidor_telefono = data['repartidor_telefono']
        if 'en_ruta' in data:
            tracking.en_ruta = data['en_ruta']
        if 'minutos_estimados' in data:
            tracking.minutos_estimados = data['minutos_estimados']
        
        tracking.save()
        
        serializer = DeliveryTrackingSerializer(tracking)
        return Response(serializer.data, status=status.HTTP_200_OK)

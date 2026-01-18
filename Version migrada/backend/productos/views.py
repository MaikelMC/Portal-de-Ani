from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q, F
from .models import Categoria, Producto, ImagenProducto
from .serializers import (
    CategoriaSerializer, 
    ProductoListSerializer,
    ProductoDetailSerializer,
    ProductoCreateUpdateSerializer,
    ProductoStockSerializer,
    ImagenProductoSerializer
)
from .permissions import IsAdminOrDependiente, IsAdminOrDependienteOrReadOnly


class CategoriaViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gestionar categorías
    
    list: Lista todas las categorías activas (público)
    retrieve: Obtiene detalle de una categoría (público)
    create/update/delete: Solo Admin y Dependiente
    """
    queryset = Categoria.objects.all()
    serializer_class = CategoriaSerializer
    permission_classes = [IsAdminOrDependienteOrReadOnly]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['nombre', 'descripcion']
    ordering_fields = ['nombre', 'orden', 'fecha_creacion']
    ordering = ['orden', 'nombre']
    
    def get_queryset(self):
        queryset = Categoria.objects.all()
        
        # Si no es admin/dependiente, solo mostrar categorías activas
        if not self.request.user.is_authenticated or \
           self.request.user.role not in ['ADMIN', 'DEPENDIENTE']:
            queryset = queryset.filter(activa=True)
        
        return queryset
    
    @action(detail=True, methods=['get'])
    def productos(self, request, pk=None):
        """Obtiene todos los productos de una categoría"""
        categoria = self.get_object()
        productos = categoria.productos.filter(disponible=True)
        serializer = ProductoListSerializer(productos, many=True)
        return Response(serializer.data)


class ProductoViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gestionar productos
    
    list: Lista productos disponibles (público)
    retrieve: Obtiene detalle de un producto (público)
    create/update/delete: Solo Admin y Dependiente
    """
    queryset = Producto.objects.all()
    permission_classes = [IsAdminOrDependienteOrReadOnly]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['nombre', 'descripcion', 'ingredientes']
    ordering_fields = ['nombre', 'precio', 'fecha_creacion', 'categoria']
    ordering = ['categoria', 'nombre']
    
    def get_serializer_class(self):
        if self.action == 'list':
            return ProductoListSerializer
        elif self.action in ['create', 'update', 'partial_update']:
            return ProductoCreateUpdateSerializer
        return ProductoDetailSerializer
    
    def get_queryset(self):
        queryset = Producto.objects.select_related('categoria').all()
        
        # Si no es admin/dependiente, solo mostrar productos disponibles
        if not self.request.user.is_authenticated or \
           self.request.user.role not in ['ADMIN', 'DEPENDIENTE']:
            queryset = queryset.filter(disponible=True, categoria__activa=True)
        
        # Filtros opcionales por query params
        categoria = self.request.query_params.get('categoria', None)
        destacado = self.request.query_params.get('destacado', None)
        nuevo = self.request.query_params.get('nuevo', None)
        en_oferta = self.request.query_params.get('en_oferta', None)
        precio_min = self.request.query_params.get('precio_min', None)
        precio_max = self.request.query_params.get('precio_max', None)
        
        if categoria:
            queryset = queryset.filter(categoria_id=categoria)
        
        if destacado is not None:
            queryset = queryset.filter(destacado=destacado.lower() == 'true')
        
        if nuevo is not None:
            queryset = queryset.filter(nuevo=nuevo.lower() == 'true')
        
        if en_oferta is not None and en_oferta.lower() == 'true':
            queryset = queryset.filter(precio_oferta__isnull=False)
        
        if precio_min:
            queryset = queryset.filter(precio__gte=precio_min)
        
        if precio_max:
            queryset = queryset.filter(precio__lte=precio_max)
        
        return queryset
    
    @action(detail=False, methods=['get'])
    def destacados(self, request):
        """Obtiene productos destacados"""
        productos = self.get_queryset().filter(destacado=True)[:8]
        serializer = ProductoListSerializer(productos, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def nuevos(self, request):
        """Obtiene productos nuevos"""
        productos = self.get_queryset().filter(nuevo=True)[:8]
        serializer = ProductoListSerializer(productos, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def ofertas(self, request):
        """Obtiene productos en oferta"""
        productos = self.get_queryset().filter(precio_oferta__isnull=False)
        serializer = ProductoListSerializer(productos, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def stock_bajo(self, request):
        """Obtiene productos con stock bajo (solo admin/dependiente)"""
        if not request.user.is_authenticated or \
           request.user.role not in ['ADMIN', 'DEPENDIENTE']:
            return Response(
                {'error': 'No tiene permisos para esta acción'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        productos = Producto.objects.filter(
            sin_limite_stock=False,
            stock__lte=F('stock_minimo')
        )
        serializer = ProductoListSerializer(productos, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'], permission_classes=[IsAdminOrDependiente])
    def actualizar_stock(self, request, pk=None):
        """Actualiza el stock de un producto"""
        producto = self.get_object()
        serializer = ProductoStockSerializer(data=request.data)
        
        if serializer.is_valid():
            cantidad = serializer.validated_data['cantidad']
            operacion = serializer.validated_data['operacion']
            
            if operacion == 'aumentar':
                producto.aumentar_stock(cantidad)
            elif operacion == 'reducir':
                if not producto.reducir_stock(cantidad):
                    return Response(
                        {'error': 'Stock insuficiente'},
                        status=status.HTTP_400_BAD_REQUEST
                    )
            else:  # establecer
                producto.stock = cantidad
                producto.save()
            
            return Response({
                'mensaje': f'Stock actualizado correctamente',
                'stock_actual': producto.stock
            })
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['get'])
    def buscar(self, request):
        """Búsqueda avanzada de productos"""
        query = request.query_params.get('q', '')
        
        if len(query) < 2:
            return Response(
                {'error': 'La búsqueda debe tener al menos 2 caracteres'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        productos = self.get_queryset().filter(
            Q(nombre__icontains=query) |
            Q(descripcion__icontains=query) |
            Q(ingredientes__icontains=query) |
            Q(categoria__nombre__icontains=query)
        )
        
        serializer = ProductoListSerializer(productos, many=True)
        return Response(serializer.data)


class ImagenProductoViewSet(viewsets.ModelViewSet):
    """ViewSet para gestionar imágenes adicionales de productos"""
    queryset = ImagenProducto.objects.all()
    serializer_class = ImagenProductoSerializer
    permission_classes = [IsAdminOrDependiente]
    
    def get_queryset(self):
        producto_id = self.request.query_params.get('producto', None)
        if producto_id:
            return ImagenProducto.objects.filter(producto_id=producto_id)
        return ImagenProducto.objects.all()

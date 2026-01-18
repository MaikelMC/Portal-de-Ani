from rest_framework import serializers
from .models import Categoria, Producto, ImagenProducto


class CategoriaSerializer(serializers.ModelSerializer):
    """Serializer para listar categorías"""
    cantidad_productos = serializers.ReadOnlyField()
    
    class Meta:
        model = Categoria
        fields = ['id', 'nombre', 'descripcion', 'imagen', 'activa', 
                  'orden', 'cantidad_productos', 'fecha_creacion']


class CategoriaSimpleSerializer(serializers.ModelSerializer):
    """Serializer simplificado para categorías (usado en productos)"""
    
    class Meta:
        model = Categoria
        fields = ['id', 'nombre']


class ImagenProductoSerializer(serializers.ModelSerializer):
    """Serializer para imágenes adicionales de productos"""
    
    class Meta:
        model = ImagenProducto
        fields = ['id', 'imagen', 'descripcion', 'orden']


class ProductoListSerializer(serializers.ModelSerializer):
    """Serializer para listar productos (vista resumida)"""
    categoria = CategoriaSimpleSerializer(read_only=True)
    precio_final = serializers.ReadOnlyField()
    tiene_oferta = serializers.ReadOnlyField()
    porcentaje_descuento = serializers.ReadOnlyField()
    en_stock = serializers.ReadOnlyField()
    stock = serializers.ReadOnlyField()
    stock_minimo = serializers.ReadOnlyField()
    sin_limite_stock = serializers.ReadOnlyField()
    stock_bajo = serializers.ReadOnlyField()
    
    class Meta:
        model = Producto
        fields = ['id', 'nombre', 'descripcion', 'categoria', 'precio', 
              'precio_oferta', 'precio_final', 'imagen', 'tamaño',
              'tiene_oferta', 'porcentaje_descuento', 'disponible', 
              'destacado', 'nuevo', 'en_stock', 'stock', 'stock_minimo',
              'sin_limite_stock', 'stock_bajo']


class ProductoDetailSerializer(serializers.ModelSerializer):
    """Serializer para detalle de producto (vista completa)"""
    categoria = CategoriaSimpleSerializer(read_only=True)
    categoria_id = serializers.PrimaryKeyRelatedField(
        queryset=Categoria.objects.all(),
        source='categoria',
        write_only=True
    )
    imagenes_adicionales = ImagenProductoSerializer(many=True, read_only=True)
    precio_final = serializers.ReadOnlyField()
    tiene_oferta = serializers.ReadOnlyField()
    porcentaje_descuento = serializers.ReadOnlyField()
    en_stock = serializers.ReadOnlyField()
    stock_bajo = serializers.ReadOnlyField()
    
    class Meta:
        model = Producto
        fields = ['id', 'nombre', 'descripcion', 'categoria', 'categoria_id',
                  'precio', 'precio_oferta', 'precio_final', 'imagen', 'tamaño',
                  'stock', 'stock_minimo', 'sin_limite_stock', 'tiene_oferta', 
                  'porcentaje_descuento', 'disponible', 'destacado', 'nuevo',
                  'en_stock', 'stock_bajo', 'ingredientes', 'alergenos', 
                  'calorias', 'tiempo_preparacion', 'imagenes_adicionales',
                  'fecha_creacion', 'fecha_actualizacion']


class ProductoCreateUpdateSerializer(serializers.ModelSerializer):
    """Serializer para crear/actualizar productos"""
    
    class Meta:
        model = Producto
        fields = ['nombre', 'descripcion', 'categoria', 'precio', 'precio_oferta',
                  'imagen', 'tamaño', 'stock', 'stock_minimo', 'sin_limite_stock',
                  'disponible', 'destacado', 'nuevo', 'ingredientes', 'alergenos',
                  'calorias', 'tiempo_preparacion']
    
    def validate_precio_oferta(self, value):
        """Valida que el precio de oferta sea menor al precio normal"""
        if value and 'precio' in self.initial_data:
            precio = self.initial_data.get('precio')
            if value >= float(precio):
                raise serializers.ValidationError(
                    "El precio de oferta debe ser menor al precio normal"
                )
        return value


class ProductoStockSerializer(serializers.Serializer):
    """Serializer para actualizar stock"""
    cantidad = serializers.IntegerField(min_value=1)
    operacion = serializers.ChoiceField(choices=['aumentar', 'reducir', 'establecer'])

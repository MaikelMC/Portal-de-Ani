from rest_framework import serializers
from .models import Order, OrderItem, DeliveryTracking
from productos.models import Producto

class OrderItemSerializer(serializers.ModelSerializer):
    """Serializer para items individuales de una orden"""
    
    class Meta:
        model = OrderItem
        fields = [
            'id',
            'producto',
            'nombre_producto',
            'precio_unitario',
            'cantidad',
            'subtotal',
            'notas'
        ]
        read_only_fields = ['id', 'subtotal']


class OrderItemCreateSerializer(serializers.ModelSerializer):
    """Serializer para crear items de orden (desde el carrito)"""
    
    producto_id = serializers.IntegerField(write_only=True)
    
    class Meta:
        model = OrderItem
        fields = [
            'producto_id',
            'nombre_producto',
            'precio_unitario',
            'cantidad',
            'notas'
        ]


class DeliveryTrackingSerializer(serializers.ModelSerializer):
    """Serializer para información de entrega y rastreo"""
    
    class Meta:
        model = DeliveryTracking
        fields = [
            'id',
            'latitud',
            'longitud',
            'repartidor_nombre',
            'repartidor_telefono',
            'en_ruta',
            'minutos_estimados',
            'fecha_salida',
            'fecha_llegada_estimada'
        ]


class OrderListSerializer(serializers.ModelSerializer):
    """Serializer para listar órdenes (información resumida)"""
    
    cantidad_items = serializers.ReadOnlyField()
    items = OrderItemSerializer(many=True, read_only=True)
    estado_display = serializers.CharField(source='get_estado_display', read_only=True)
    
    class Meta:
        model = Order
        fields = [
            'id',
            'id_pedido',
            'estado',
            'estado_display',
            'nombre_cliente',
            'email_cliente',
            'direccion',
            'barrio',
            'ciudad',
            'telefono_entrega',
            'items',
            'total',
            'cantidad_items',
            'fecha_creacion',
            'fecha_entrega_estimada'
        ]
        read_only_fields = fields


class OrderDetailSerializer(serializers.ModelSerializer):
    """Serializer para detalle completo de una orden"""
    
    items = OrderItemSerializer(many=True, read_only=True)
    tracking = DeliveryTrackingSerializer(read_only=True)
    cantidad_items = serializers.ReadOnlyField()
    estado_display = serializers.CharField(source='get_estado_display', read_only=True)
    metodo_pago_display = serializers.CharField(source='get_metodo_pago_display', read_only=True)
    usuario_nombre = serializers.CharField(source='usuario.get_full_name', read_only=True)
    
    class Meta:
        model = Order
        fields = [
            'id',
            'id_pedido',
            'usuario',
            'usuario_nombre',
            'estado',
            'estado_display',
            'direccion',
            'barrio',
            'ciudad',
            'codigo_postal',
            'telefono_entrega',
            'referencia',
            'nombre_cliente',
            'email_cliente',
            'descuento',
            'total',
            'metodo_pago',
            'metodo_pago_display',
            'pagado',
            'notas',
            'notas_internas',
            'items',
            'cantidad_items',
            'tracking',
            'fecha_creacion',
            'fecha_actualizacion',
            'fecha_entrega_estimada',
            'fecha_entrega_real'
        ]
        read_only_fields = [
            'id',
            'id_pedido',
            'usuario',
            'estado',
            'usuario_nombre',
            'estado_display',
            'total',
            'metodo_pago_display',
            'items',
            'cantidad_items',
            'tracking',
            'fecha_creacion',
            'fecha_actualizacion',
            'fecha_entrega_real'
        ]


class OrderCreateSerializer(serializers.ModelSerializer):
    """Serializer para crear una nueva orden"""
    
    items_data = serializers.ListField(
        child=serializers.DictField(),
        write_only=True,
        required=True,
        help_text="Array de items del carrito con: producto_id, cantidad, precio_unitario, nombre_producto, notas (opcional)"
    )
    
    class Meta:
        model = Order
        fields = [
            'items_data',
            'direccion',
            'barrio',
            'ciudad',
            'codigo_postal',
            'telefono_entrega',
            'referencia',
            'nombre_cliente',
            'email_cliente',
            'metodo_pago',
            'notas'
        ]
    
    def validate_items_data(self, value):
        """Validar que los items sean correctos"""
        print(f"\n🔍 Validando items_data...")
        print(f"   Cantidad de items: {len(value)}")
        
        if not value or len(value) == 0:
            raise serializers.ValidationError("Debe incluir al menos un item en la orden")
        
        for i, item in enumerate(value):
            print(f"\n   Item {i+1}: {item}")
            
            # Validar campos requeridos
            campos_requeridos = ['producto_id', 'cantidad', 'precio_unitario', 'nombre_producto']
            campos_faltantes = [k for k in campos_requeridos if k not in item]
            if campos_faltantes:
                raise serializers.ValidationError(
                    f"Item {i+1}: Faltan campos - {', '.join(campos_faltantes)}"
                )
            
            # Validar cantidad
            try:
                cantidad = int(item['cantidad'])
                if cantidad <= 0:
                    raise ValueError("La cantidad debe ser mayor a 0")
            except (ValueError, TypeError) as e:
                raise serializers.ValidationError(f"Item {i+1}: Cantidad inválida - {str(e)}")
            
            # Validar precio
            try:
                precio = float(item['precio_unitario'])
                if precio < 0:
                    raise ValueError("El precio no puede ser negativo")
            except (ValueError, TypeError) as e:
                raise serializers.ValidationError(f"Item {i+1}: Precio inválido - {str(e)}")
            
            # Validar que el producto exista
            try:
                producto_id = int(item['producto_id'])
                producto = Producto.objects.get(id=producto_id)
                print(f"   ✓ Producto encontrado: {producto.nombre}")
                
                if not producto.en_stock:
                    raise serializers.ValidationError(
                        f"Item {i+1} ({item['nombre_producto']}): Producto agotado"
                    )
            except Producto.DoesNotExist:
                raise serializers.ValidationError(
                    f"Item {i+1}: Producto con ID {item['producto_id']} no existe"
                )
            except (ValueError, TypeError) as e:
                raise serializers.ValidationError(
                    f"Item {i+1}: producto_id debe ser un número entero"
                )
        
        print(f"✅ Todos los items son válidos\n")
        return value
    
    def validate_direccion(self, value):
        """Validar dirección"""
        if not value or len(value.strip()) < 5:
            raise serializers.ValidationError("La dirección debe tener al menos 5 caracteres")
        return value
    
    def validate_telefono_entrega(self, value):
        """Validar teléfono"""
        import re
        if not value or not re.fullmatch(r"\d{8}", value.strip()):
            raise serializers.ValidationError("Teléfono inválido. Debe contener exactamente 8 dígitos numéricos")
        return value
    
    def create(self, validated_data):
        """Crear orden con sus items"""
        items_data = validated_data.pop('items_data')
        
        # Calcular totales ANTES de crear la orden
        subtotal = 0
        for item_data in items_data:
            precio_unitario = float(item_data.get('precio_unitario', 0))
            cantidad = int(item_data.get('cantidad', 1))
            subtotal += precio_unitario * cantidad
        
        # Calcular total (se almacena solo el total)
        impuesto = subtotal * 0.1  # cálculo interno (no se persiste por separado)
        costo_envio = 3.50
        total = subtotal + impuesto + costo_envio
        
        # Crear la orden CON los totales calculados
        usuario = self.context['request'].user
        orden = Order.objects.create(
            usuario=usuario,
            total=total,
            **validated_data
        )
        
        # Crear items
        for item_data in items_data:
            precio_unitario = float(item_data.get('precio_unitario', 0))
            cantidad = int(item_data.get('cantidad', 1))
            
            OrderItem.objects.create(
                order=orden,
                nombre_producto=item_data.get('nombre_producto'),
                precio_unitario=precio_unitario,
                cantidad=cantidad,
                notas=item_data.get('notas', '')
            )
        
        return orden


class OrderUpdateStatusSerializer(serializers.ModelSerializer):
    """Serializer para actualizar el estado de una orden (solo admin)"""
    
    class Meta:
        model = Order
        fields = ['estado', 'notas_internas', 'fecha_entrega_estimada']


class OrderCancelSerializer(serializers.Serializer):
    """Serializer para cancelar una orden"""
    
    razon = serializers.CharField(
        required=False,
        max_length=500,
        help_text="Razón de la cancelación"
    )
    
    def validate_razon(self, value):
        if value and len(value.strip()) == 0:
            raise serializers.ValidationError("La razón no puede estar vacía")
        return value

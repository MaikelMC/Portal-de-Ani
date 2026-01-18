from django.db import models
from decimal import Decimal
from django.utils import timezone
from users.models import User
from productos.models import Producto

class Order(models.Model):
    """Modelo para pedidos a domicilio"""
    
    # Estados del pedido (reducidos a Enviado / Recibido)
    ESTADO_CHOICES = [
        ('ENVIADO', 'Enviado'),
        ('RECIBIDO', 'Recibido'),
    ]
    
    # Métodos de pago
    METODO_PAGO_CHOICES = [
        ('EFECTIVO', 'Efectivo'),
        ('TARJETA', 'Tarjeta de Crédito/Débito'),
        ('TRANSFERENCIA', 'Transferencia Bancaria'),
        ('BILLETERA', 'Billetera Digital'),
    ]
    
    # Información general
    id_pedido = models.CharField(max_length=20, unique=True, editable=False)
    usuario = models.ForeignKey(User, on_delete=models.CASCADE, related_name='pedidos')
    estado = models.CharField(max_length=20, choices=ESTADO_CHOICES, default='ENVIADO')
    # Si la orden fue cancelada/ocultada para el usuario, se marcará como no visible.
    visible = models.BooleanField(default=True, db_index=True)
    
    # Información de entrega
    direccion = models.CharField(max_length=255)
    barrio = models.CharField(max_length=100)
    ciudad = models.CharField(max_length=100, default='Santiago')
    codigo_postal = models.CharField(max_length=10, blank=True)
    telefono_entrega = models.CharField(max_length=20)
    referencia = models.TextField(blank=True, help_text='Referencia adicional del lugar')
    
    # Información del cliente
    nombre_cliente = models.CharField(max_length=150)
    email_cliente = models.EmailField()
    
    # Detalles de la orden
    descuento = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    total = models.DecimalField(max_digits=10, decimal_places=2)
    
    # Método de pago
    metodo_pago = models.CharField(max_length=20, choices=METODO_PAGO_CHOICES, default='EFECTIVO')
    pagado = models.BooleanField(default=False)
    
    # Notas especiales
    notas = models.TextField(blank=True, help_text='Notas especiales del cliente')
    notas_internas = models.TextField(blank=True, help_text='Notas internas del restaurante')
    
    # Timestamps
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)
    fecha_entrega_estimada = models.DateTimeField(null=True, blank=True)
    fecha_entrega_real = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        ordering = ['-fecha_creacion']
        verbose_name = 'Pedido'
        verbose_name_plural = 'Pedidos'
        indexes = [
            models.Index(fields=['usuario', '-fecha_creacion']),
            models.Index(fields=['id_pedido']),
            models.Index(fields=['visible', '-fecha_creacion']),
        ]
    
    def __str__(self):
        return f"Pedido {self.id_pedido} - {self.usuario.username}"
    
    def save(self, *args, **kwargs):
        # Generar ID único si no existe
        if not self.id_pedido:
            import uuid
            fecha = timezone.now().strftime('%Y%m%d')
            self.id_pedido = f"PED-{fecha}-{uuid.uuid4().hex[:8].upper()}"
        
        super().save(*args, **kwargs)
    
    @property
    def cantidad_items(self):
        """Retorna la cantidad total de items en la orden"""
        return self.items.aggregate(
            total=models.Sum('cantidad')
        )['total'] or 0


class OrderItem(models.Model):
    """Modelo para items individuales en una orden"""
    
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    producto = models.ForeignKey(Producto, on_delete=models.SET_NULL, null=True, blank=True)
    
    # Información del producto al momento del pedido (snapshot)
    nombre_producto = models.CharField(max_length=255)
    precio_unitario = models.DecimalField(max_digits=10, decimal_places=2)
    cantidad = models.PositiveIntegerField(default=1)
    
    # Especificaciones adicionales
    notas = models.TextField(blank=True, help_text='Notas especiales para este item')
    
    class Meta:
        verbose_name = 'Item del Pedido'
        verbose_name_plural = 'Items del Pedido'
    
    def __str__(self):
        return f"{self.nombre_producto} x{self.cantidad}"
    
    @property
    def subtotal(self):
        """Calcula el subtotal del item"""
        # Protección: si no existe precio_unitario, intentar usar precio del producto
        precio = self.precio_unitario
        if precio is None and self.producto is not None:
            try:
                precio = getattr(self.producto, 'precio', None)
            except Exception:
                precio = None

        if precio is None:
            return Decimal('0.00')

        return precio * Decimal(self.cantidad)


class DeliveryTracking(models.Model):
    """Modelo para rastrear el estado de la entrega"""
    
    order = models.OneToOneField(Order, on_delete=models.CASCADE, related_name='tracking')
    
    # Localización
    latitud = models.FloatField(null=True, blank=True)
    longitud = models.FloatField(null=True, blank=True)
    
    # Información del repartidor
    repartidor_nombre = models.CharField(max_length=150, blank=True)
    repartidor_telefono = models.CharField(max_length=20, blank=True)
    repartidor_foto = models.ImageField(upload_to='repartidores/', null=True, blank=True)
    
    # Estado
    en_ruta = models.BooleanField(default=False)
    minutos_estimados = models.PositiveIntegerField(null=True, blank=True)
    
    # Timeline
    fecha_salida = models.DateTimeField(null=True, blank=True)
    fecha_llegada_estimada = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        verbose_name = 'Rastreo de Entrega'
        verbose_name_plural = 'Rastreos de Entrega'
    
    def __str__(self):
        return f"Rastreo - {self.order.id_pedido}"

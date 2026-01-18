from django.db import models
from django.core.validators import MinValueValidator
from decimal import Decimal


class Categoria(models.Model):
    """
    Categorías de productos: Café, Postres, Bebidas, Snacks, etc.
    """
    nombre = models.CharField(max_length=100, unique=True, verbose_name='Nombre')
    descripcion = models.TextField(blank=True, null=True, verbose_name='Descripción')
    imagen = models.ImageField(upload_to='categorias/', blank=True, null=True, verbose_name='Imagen')
    activa = models.BooleanField(default=True, verbose_name='Activa')
    orden = models.PositiveIntegerField(default=0, verbose_name='Orden de visualización')
    fecha_creacion = models.DateTimeField(auto_now_add=True, verbose_name='Fecha de Creación')
    fecha_actualizacion = models.DateTimeField(auto_now=True, verbose_name='Última Actualización')
    
    class Meta:
        verbose_name = 'Categoría'
        verbose_name_plural = 'Categorías'
        ordering = ['orden', 'nombre']
    
    def __str__(self):
        return self.nombre
    
    @property
    def cantidad_productos(self):
        return self.productos.filter(disponible=True).count()


class Producto(models.Model):
    """
    Productos del menú de la cafetería
    """
    TAMAÑO_CHOICES = [
        ('UNICO', 'Tamaño Único'),
        ('PEQUEÑO', 'Pequeño'),
        ('MEDIANO', 'Mediano'),
        ('GRANDE', 'Grande'),
    ]
    
    nombre = models.CharField(max_length=200, verbose_name='Nombre')
    descripcion = models.TextField(blank=True, null=True, verbose_name='Descripción')
    categoria = models.ForeignKey(
        Categoria, 
        on_delete=models.CASCADE, 
        related_name='productos',
        verbose_name='Categoría'
    )
    precio = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.01'))],
        verbose_name='Precio'
    )
    precio_oferta = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        blank=True, 
        null=True,
        validators=[MinValueValidator(Decimal('0.01'))],
        verbose_name='Precio de Oferta'
    )
    imagen = models.ImageField(upload_to='productos/', blank=True, null=True, verbose_name='Imagen')
    tamaño = models.CharField(
        max_length=20, 
        choices=TAMAÑO_CHOICES, 
        default='UNICO',
        verbose_name='Tamaño'
    )
    
    # Control de stock
    stock = models.PositiveIntegerField(default=0, verbose_name='Stock Disponible')
    stock_minimo = models.PositiveIntegerField(default=5, verbose_name='Stock Mínimo')
    sin_limite_stock = models.BooleanField(
        default=False, 
        verbose_name='Sin límite de stock',
        help_text='Marcar si el producto siempre está disponible (ej: café)'
    )
    
    # Estado
    disponible = models.BooleanField(default=True, verbose_name='Disponible')
    destacado = models.BooleanField(default=False, verbose_name='Producto Destacado')
    nuevo = models.BooleanField(default=False, verbose_name='Producto Nuevo')
    
    # Información adicional
    ingredientes = models.TextField(blank=True, null=True, verbose_name='Ingredientes')
    alergenos = models.CharField(max_length=255, blank=True, null=True, verbose_name='Alérgenos')
    calorias = models.PositiveIntegerField(blank=True, null=True, verbose_name='Calorías')
    tiempo_preparacion = models.PositiveIntegerField(
        default=5, 
        verbose_name='Tiempo de preparación (min)'
    )
    
    # Metadata
    fecha_creacion = models.DateTimeField(auto_now_add=True, verbose_name='Fecha de Creación')
    fecha_actualizacion = models.DateTimeField(auto_now=True, verbose_name='Última Actualización')
    
    class Meta:
        verbose_name = 'Producto'
        verbose_name_plural = 'Productos'
        ordering = ['categoria', 'nombre']
    
    def __str__(self):
        return f"{self.nombre} - ${self.precio}"
    
    @property
    def precio_final(self):
        """Retorna el precio de oferta si existe, sino el precio normal"""
        return self.precio_oferta if self.precio_oferta else self.precio
    
    @property
    def tiene_oferta(self):
        """Verifica si el producto tiene precio de oferta"""
        return self.precio_oferta is not None and self.precio_oferta < self.precio
    
    @property
    def porcentaje_descuento(self):
        """Calcula el porcentaje de descuento si hay oferta"""
        if self.tiene_oferta:
            descuento = ((self.precio - self.precio_oferta) / self.precio) * 100
            return round(descuento, 0)
        return 0
    
    @property
    def en_stock(self):
        """Verifica si el producto está en stock"""
        if self.sin_limite_stock:
            return True
        return self.stock > 0
    
    @property
    def stock_bajo(self):
        """Verifica si el stock está por debajo del mínimo"""
        if self.sin_limite_stock:
            return False
        return self.stock <= self.stock_minimo
    
    def reducir_stock(self, cantidad):
        """Reduce el stock del producto"""
        if not self.sin_limite_stock:
            if self.stock >= cantidad:
                self.stock -= cantidad
                self.save()
                return True
            return False
        return True
    
    def aumentar_stock(self, cantidad):
        """Aumenta el stock del producto"""
        if not self.sin_limite_stock:
            self.stock += cantidad
            self.save()


class ImagenProducto(models.Model):
    """
    Imágenes adicionales para productos
    """
    producto = models.ForeignKey(
        Producto, 
        on_delete=models.CASCADE, 
        related_name='imagenes_adicionales',
        verbose_name='Producto'
    )
    imagen = models.ImageField(upload_to='productos/galeria/', verbose_name='Imagen')
    descripcion = models.CharField(max_length=255, blank=True, null=True, verbose_name='Descripción')
    orden = models.PositiveIntegerField(default=0, verbose_name='Orden')
    
    class Meta:
        verbose_name = 'Imagen de Producto'
        verbose_name_plural = 'Imágenes de Productos'
        ordering = ['orden']
    
    def __str__(self):
        return f"Imagen de {self.producto.nombre}"

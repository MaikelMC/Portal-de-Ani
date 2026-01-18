from django.contrib import admin
from django.utils.html import format_html
import logging
from .models import Categoria, Producto, ImagenProducto


class ImagenProductoInline(admin.TabularInline):
    """Inline para agregar imágenes adicionales a productos"""
    model = ImagenProducto
    extra = 1
    fields = ['imagen', 'descripcion', 'orden']


@admin.register(Categoria)
class CategoriaAdmin(admin.ModelAdmin):
    """Admin para categorías"""
    list_display = ['nombre', 'activa', 'orden', 'cantidad_productos', 'fecha_creacion']
    list_filter = ['activa', 'fecha_creacion']
    search_fields = ['nombre', 'descripcion']
    list_editable = ['activa', 'orden']
    ordering = ['orden', 'nombre']
    readonly_fields = ['fecha_creacion', 'fecha_actualizacion']
    
    fieldsets = (
        ('Información Básica', {
            'fields': ('nombre', 'descripcion', 'imagen')
        }),
        ('Configuración', {
            'fields': ('activa', 'orden')
        }),
        ('Fechas', {
            'fields': ('fecha_creacion', 'fecha_actualizacion'),
            'classes': ('collapse',)
        }),
    )


@admin.register(Producto)
class ProductoAdmin(admin.ModelAdmin):
    """Admin para productos"""
    list_display = ['nombre', 'categoria', 'precio_display', 'stock_display', 
                    'disponible', 'destacado', 'nuevo']
    list_filter = ['categoria', 'disponible', 'destacado', 'nuevo', 
                   'sin_limite_stock', 'tamaño', 'fecha_creacion']
    search_fields = ['nombre', 'descripcion', 'ingredientes']
    list_editable = ['disponible', 'destacado', 'nuevo']
    ordering = ['categoria', 'nombre']
    readonly_fields = ['fecha_creacion', 'fecha_actualizacion', 'imagen_preview']
    inlines = [ImagenProductoInline]
    list_per_page = 20
    
    fieldsets = (
        ('Información Básica', {
            'fields': ('nombre', 'descripcion', 'categoria', 'imagen', 'imagen_preview')
        }),
        ('Precios', {
            'fields': ('precio', 'precio_oferta', 'tamaño')
        }),
        ('Control de Stock', {
            'fields': ('stock', 'stock_minimo', 'sin_limite_stock')
        }),
        ('Estado', {
            'fields': ('disponible', 'destacado', 'nuevo')
        }),
        ('Información Adicional', {
            'fields': ('ingredientes', 'alergenos', 'calorias', 'tiempo_preparacion'),
            'classes': ('collapse',)
        }),
        ('Fechas', {
            'fields': ('fecha_creacion', 'fecha_actualizacion'),
            'classes': ('collapse',)
        }),
    )
    
    def precio_display(self, obj):
        """Muestra el precio con formato"""
        try:
            if obj.tiene_oferta:
                return format_html(
                    '<span style="text-decoration: line-through; color: #999;">${}</span> '
                    '<span style="color: green; font-weight: bold;">${}</span> '
                    '<span style="background: #ff6b6b; color: white; padding: 2px 6px; border-radius: 4px; font-size: 11px;">-{}%</span>',
                    obj.precio,
                    obj.precio_oferta,
                    obj.porcentaje_descuento
                )
            return f"${obj.precio}"
        except Exception as e:
            logging.exception('Error rendering precio_display for Producto %s', getattr(obj, 'id', 'unknown'))
            return '—'
    precio_display.short_description = 'Precio'
    
    def stock_display(self, obj):
        """Muestra el stock con indicador visual"""
        try:
            if obj.sin_limite_stock:
                return format_html('<span style="color: blue;">∞ Ilimitado</span>')

            if obj.stock_bajo:
                return format_html(
                    '<span style="color: red; font-weight: bold;">⚠️ {} unidades</span>',
                    obj.stock
                )
            return f"{obj.stock} unidades"
        except Exception:
            logging.exception('Error rendering stock_display for Producto %s', getattr(obj, 'id', 'unknown'))
            return '—'
    stock_display.short_description = 'Stock'
    
    def imagen_preview(self, obj):
        """Muestra preview de la imagen"""
        try:
            if obj.imagen:
                return format_html(
                    '<img src="{}" style="max-height: 100px; border-radius: 8px;" />',
                    obj.imagen.url
                )
            return "Sin imagen"
        except Exception:
            logging.exception('Error rendering imagen_preview for Producto %s', getattr(obj, 'id', 'unknown'))
            return 'Sin imagen'
    imagen_preview.short_description = 'Preview'


@admin.register(ImagenProducto)
class ImagenProductoAdmin(admin.ModelAdmin):
    """Admin para imágenes adicionales"""
    list_display = ['producto', 'descripcion', 'orden']
    list_filter = ['producto']
    ordering = ['producto', 'orden']

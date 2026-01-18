from django.contrib import admin
from django.utils.html import format_html
import logging
from .models import Order, OrderItem, DeliveryTracking


class OrderItemInline(admin.TabularInline):
    """Inline para editar items de una orden"""
    model = OrderItem
    extra = 0
    fields = ['nombre_producto', 'precio_unitario', 'cantidad', 'subtotal', 'notas']
    readonly_fields = ['subtotal']


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    """Administrador de órdenes"""
    
    list_display = [
        'id_pedido',
        'usuario',
        'estado_display',
        'total',
        'cantidad_items_display',
        'fecha_creacion_display',
        'acciones'
    ]
    
    list_filter = [
        'estado',
        'metodo_pago',
        'pagado',
        'fecha_creacion'
    ]
    
    search_fields = [
        'id_pedido',
        'usuario__email',
        'usuario__first_name',
        'usuario__last_name',
        'nombre_cliente',
        'email_cliente',
        'telefono_entrega'
    ]
    
    readonly_fields = [
        'id_pedido',
        'usuario',
        'total',
        'cantidad_items_display',
        'fecha_creacion',
        'fecha_actualizacion',
        'estado_display'
    ]
    
    fieldsets = (
        ('Información General', {
            'fields': ('id_pedido', 'usuario', 'estado_display', 'fecha_creacion', 'fecha_actualizacion')
        }),
        ('Datos del Cliente', {
            'fields': ('nombre_cliente', 'email_cliente', 'telefono_entrega')
        }),
        ('Dirección de Entrega', {
            'fields': ('direccion', 'barrio', 'ciudad', 'codigo_postal', 'referencia')
        }),
        ('Pagos', {
            'fields': ('metodo_pago', 'pagado', 'descuento', 'total')
        }),
        ('Notas', {
            'fields': ('notas', 'notas_internas'),
            'classes': ('collapse',)
        }),
        ('Entrega', {
            'fields': ('fecha_entrega_estimada', 'fecha_entrega_real'),
            'classes': ('collapse',)
        }),
    )
    
    inlines = [OrderItemInline]
    
    def estado_display(self, obj):
        """Mostrar estado con color"""
        colores = {
            'ENVIADO': '#FF9800',
            'RECIBIDO': '#4CAF50'
        }
        color = colores.get(obj.estado, '#999')
        try:
            return format_html(
                '<span style="color: white; background-color: {}; padding: 5px 10px; border-radius: 3px;">{}</span>',
                color,
                obj.get_estado_display()
            )
        except Exception:
            logging.exception('Error rendering estado_display for Order %s', getattr(obj, 'id_pedido', 'unknown'))
            return obj.get_estado_display() or '—'
    estado_display.short_description = 'Estado'
    
    def cantidad_items_display(self, obj):
        """Mostrar cantidad de items"""
        return f"{obj.cantidad_items} items"
    cantidad_items_display.short_description = 'Cantidad de Items'
    
    def fecha_creacion_display(self, obj):
        """Mostrar fecha de creación formateada"""
        return obj.fecha_creacion.strftime('%d/%m/%Y %H:%M')
    fecha_creacion_display.short_description = 'Fecha'
    
    def acciones(self, obj):
        """Botones de acción"""
        try:
            return format_html(
                '<a class="button" href="#" onclick="return false;">Ver</a>&nbsp;'
                '<a class="button" href="#" onclick="return false;">Editar</a>'
            )
        except Exception:
            logging.exception('Error rendering acciones for Order %s', getattr(obj, 'id_pedido', 'unknown'))
            return ''
    acciones.short_description = 'Acciones'
    
    actions = ['marcar_recibido']

    def marcar_recibido(self, request, queryset):
        """Acción: marcar órdenes como recibidas"""
        from django.utils import timezone
        count = queryset.update(estado='RECIBIDO', fecha_entrega_real=timezone.now())
        self.message_user(request, f'{count} órdenes marcadas como recibidas')
    marcar_recibido.short_description = 'Marcar como Recibido'


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    """Administrador de items de órdenes"""
    
    list_display = ['id', 'order', 'nombre_producto', 'cantidad', 'precio_unitario', 'subtotal']
    list_filter = ['order__estado', 'order__fecha_creacion']
    search_fields = ['nombre_producto', 'order__id_pedido']
    readonly_fields = ['subtotal', 'order']
    
    fieldsets = (
        ('Orden', {
            'fields': ('order',)
        }),
        ('Producto', {
            'fields': ('nombre_producto', 'precio_unitario', 'cantidad')
        }),
        ('Totales', {
            'fields': ('subtotal',)
        }),
        ('Notas', {
            'fields': ('notas',),
            'classes': ('collapse',)
        }),
    )


@admin.register(DeliveryTracking)
class DeliveryTrackingAdmin(admin.ModelAdmin):
    """Administrador de rastreo de entregas"""
    
    list_display = ['order', 'repartidor_nombre', 'en_ruta', 'minutos_estimados', 'fecha_salida_display']
    list_filter = ['en_ruta', 'fecha_salida']
    search_fields = ['repartidor_nombre', 'order__id_pedido']
    readonly_fields = ['order', 'fecha_salida', 'fecha_llegada_estimada']
    
    fieldsets = (
        ('Orden', {
            'fields': ('order',)
        }),
        ('Repartidor', {
            'fields': ('repartidor_nombre', 'repartidor_telefono', 'en_ruta')
        }),
        ('Ubicación', {
            'fields': ('latitud', 'longitud'),
            'classes': ('collapse',)
        }),
        ('Tiempos', {
            'fields': ('minutos_estimados', 'fecha_salida', 'fecha_llegada_estimada')
        }),
    )
    
    def fecha_salida_display(self, obj):
        """Mostrar fecha de salida formateada"""
        if obj.fecha_salida:
            return obj.fecha_salida.strftime('%d/%m/%Y %H:%M')
        return '-'
    fecha_salida_display.short_description = 'Fecha de Salida'


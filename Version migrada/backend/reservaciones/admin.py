from django.contrib import admin
from django.utils.html import format_html
import logging
from django.urls import reverse
from django.db.models import Q

from .models import Reservacion, Mesa, DisponibilidadRestaurante, FechaEspecial


@admin.register(Reservacion)
class ReservacionAdmin(admin.ModelAdmin):
    """Admin interface para reservaciones"""
    
    list_display = [
        'id_reservacion',
        'usuario_nombre',
        'fecha_reservacion_display',
        'hora_reservacion',
        'cantidad_personas',
        'estado_badge',
        'mesa_display',
        'fecha_creacion'
    ]
    
    list_filter = [
        'estado',
        'fecha_reservacion',
        'fecha_creacion'
    ]
    
    search_fields = [
        'id_reservacion',
        'usuario__first_name',
        'usuario__last_name',
        'usuario__email',
        'telefono_cliente',
        'notas'
    ]
    
    readonly_fields = [
        'id_reservacion',
        'usuario',
        'fecha_creacion',
        'fecha_actualizacion',
        'es_hoy',
        'es_proxima',
        'paso_la_hora'
    ]
    
    fieldsets = (
        ('Información de Reservación', {
            'fields': ('id_reservacion', 'usuario', 'estado', 'fecha_creacion', 'fecha_actualizacion')
        }),
        ('Detalles de Reservación', {
            'fields': ('fecha_reservacion', 'hora_reservacion', 'cantidad_personas', 'numero_mesa')
        }),
        ('Información del Cliente', {
            'fields': ('nombre_cliente', 'email_cliente', 'telefono_cliente')
        }),
        ('Notas', {
            'fields': ('notas', 'notas_internas')
        }),
        ('Indicadores', {
            'fields': ('es_hoy', 'es_proxima', 'paso_la_hora')
        })
    )
    
    actions = ['marcar_confirmada', 'marcar_completada', 'marcar_no_presentada', 'marcar_cancelada']
    
    def usuario_nombre(self, obj):
        """Mostrar nombre del usuario"""
        return f"{obj.usuario.first_name} {obj.usuario.last_name}".strip() or obj.usuario.username
    usuario_nombre.short_description = "Usuario"
    
    def fecha_reservacion_display(self, obj):
        """Mostrar fecha de reservación formateada"""
        from django.utils.formats import date_format
        return date_format(obj.fecha_reservacion, 'SHORT_DATE_FORMAT')
    fecha_reservacion_display.short_description = "Fecha"
    
    def estado_badge(self, obj):
        """Mostrar estado como badge coloreado"""
        colors = {
            'PENDIENTE': '#FFA500',  # Naranja
            'CONFIRMADA': '#4CAF50',  # Verde
            'COMPLETADA': '#2196F3',  # Azul
            'CANCELADA': '#F44336',  # Rojo
            'NO_PRESENTADO': '#FF5722'  # Rojo oscuro
        }
        color = colors.get(obj.estado, '#999')
        
        try:
            return format_html(
                '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>',
                color,
                obj.get_estado_display()
            )
        except Exception:
            logging.exception('Error rendering estado_badge for Reservacion %s', getattr(obj, 'id_reservacion', 'unknown'))
            return obj.get_estado_display() or '—'
    estado_badge.short_description = "Estado"
    
    def mesa_display(self, obj):
        """Mostrar mesa asignada"""
        if obj.numero_mesa:
            return f"Mesa {obj.numero_mesa}"
        return "—"
    mesa_display.short_description = "Mesa"
    
    def marcar_confirmada(self, request, queryset):
        """Acción: marcar reservaciones como confirmadas"""
        updated = queryset.filter(
            estado__in=['PENDIENTE']
        ).update(estado='CONFIRMADA')
        
        self.message_user(request, f'{updated} reservación(es) marcada(s) como confirmada(s).')
    marcar_confirmada.short_description = "Marcar como confirmada"
    
    def marcar_completada(self, request, queryset):
        """Acción: marcar reservaciones como completadas"""
        updated = queryset.filter(
            estado__in=['CONFIRMADA', 'PENDIENTE']
        ).update(estado='COMPLETADA')
        
        self.message_user(request, f'{updated} reservación(es) marcada(s) como completada(s).')
    marcar_completada.short_description = "Marcar como completada"
    
    def marcar_no_presentada(self, request, queryset):
        """Acción: marcar como no presentado"""
        updated = queryset.filter(
            estado__in=['CONFIRMADA']
        ).update(estado='NO_PRESENTADO')
        
        self.message_user(request, f'{updated} cliente(s) marcado(s) como no presentado.')
    marcar_no_presentada.short_description = "Marcar como no presentado"
    
    def marcar_cancelada(self, request, queryset):
        """Acción: marcar como cancelada"""
        updated = queryset.exclude(
            estado__in=['COMPLETADA', 'CANCELADA']
        ).update(estado='CANCELADA')
        
        self.message_user(request, f'{updated} reservación(es) cancelada(s).')
    marcar_cancelada.short_description = "Marcar como cancelada"


@admin.register(Mesa)
class MesaAdmin(admin.ModelAdmin):
    """Admin interface para mesas"""
    
    list_display = [
        'numero_mesa',
        'capacidad',
        'ubicacion',
        'disponible_badge',
        'reservaciones_hoy'
    ]
    
    list_filter = [
        'disponible',
        'ubicacion',
        'capacidad'
    ]
    
    fieldsets = (
        ('Información de Mesa', {
            'fields': ('numero_mesa', 'capacidad', 'ubicacion', 'disponible')
        }),
    )
    
    def disponible_badge(self, obj):
        """Mostrar disponibilidad como badge"""
        color = '#4CAF50' if obj.disponible else '#F44336'
        status = 'Disponible' if obj.disponible else 'No disponible'
        
        try:
            return format_html(
                '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>',
                color,
                status
            )
        except Exception:
            logging.exception('Error rendering disponible_badge for Mesa %s', getattr(obj, 'numero_mesa', 'unknown'))
            return status
    disponible_badge.short_description = "Disponible"
    
    def reservaciones_hoy(self, obj):
        """Mostrar número de reservaciones hoy"""
        from django.utils import timezone
        from datetime import date
        
        hoy = date.today()
        count = Reservacion.objects.filter(
            mesa=obj,
            fecha_reservacion=hoy,
            estado__in=['CONFIRMADA', 'COMPLETADA']
        ).count()
        
        return f"{count} reserva(s)"
    reservaciones_hoy.short_description = "Reservaciones hoy"


@admin.register(DisponibilidadRestaurante)
class DisponibilidadRestauranteAdmin(admin.ModelAdmin):
    """Admin interface para disponibilidad"""
    
    list_display = [
        'dia_semana_display',
        'abierto_badge',
        'horario_display'
    ]
    
    list_filter = ['abierto']
    
    fieldsets = (
        ('Día', {
            'fields': ('dia_semana',)
        }),
        ('Horario', {
            'fields': ('abierto', 'hora_apertura', 'hora_cierre')
        }),
    )
    
    def dia_semana_display(self, obj):
        """Mostrar día de la semana"""
        dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
        return dias[obj.dia_semana]
    dia_semana_display.short_description = "Día"
    
    def abierto_badge(self, obj):
        """Mostrar si está abierto"""
        color = '#4CAF50' if obj.abierto else '#F44336'
        status = 'Abierto' if obj.abierto else 'Cerrado'
        
        try:
            return format_html(
                '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>',
                color,
                status
            )
        except Exception:
            logging.exception('Error rendering abierto_badge for DisponibilidadRestaurante %s', getattr(obj, 'id', 'unknown'))
            return status
    abierto_badge.short_description = "Estado"
    
    def horario_display(self, obj):
        """Mostrar horario"""
        if obj.abierto:
            return f"{obj.hora_apertura.strftime('%H:%M')} - {obj.hora_cierre.strftime('%H:%M')}"
        return "—"
    horario_display.short_description = "Horario"


@admin.register(FechaEspecial)
class FechaEspecialAdmin(admin.ModelAdmin):
    """Admin interface para fechas especiales"""
    
    list_display = [
        'fecha',
        'tipo_badge',
        'descripcion',
        'horario_especial'
    ]
    
    list_filter = [
        'tipo',
        'fecha'
    ]
    
    search_fields = ['descripcion']
    
    fieldsets = (
        ('Información', {
            'fields': ('fecha', 'tipo', 'descripcion')
        }),
        ('Horario (si aplica)', {
            'fields': ('hora_apertura', 'hora_cierre'),
            'classes': ('collapse',)
        }),
    )
    
    def tipo_badge(self, obj):
        """Mostrar tipo como badge"""
        colors = {
            'CERRADO': '#F44336',
            'HORARIO_ESPECIAL': '#FF9800',
            'EVENTO': '#2196F3'
        }
        color = colors.get(obj.tipo, '#999')
        
        try:
            return format_html(
                '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>',
                color,
                obj.get_tipo_display()
            )
        except Exception:
            logging.exception('Error rendering tipo_badge for FechaEspecial %s', getattr(obj, 'id', 'unknown'))
            return obj.get_tipo_display() or '—'
    tipo_badge.short_description = "Tipo"
    
    def horario_especial(self, obj):
        """Mostrar horario especial si aplica"""
        if obj.tipo == 'HORARIO_ESPECIAL':
            return f"{obj.hora_apertura.strftime('%H:%M')} - {obj.hora_cierre.strftime('%H:%M')}"
        return "—"
    horario_especial.short_description = "Horario especial"

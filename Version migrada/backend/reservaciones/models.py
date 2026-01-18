from django.db import models
from django.utils import timezone
from users.models import User


class Reservacion(models.Model):
    """Modelo para reservaciones de mesas en el restaurante"""
    
    # Estados de reservación
    ESTADO_CHOICES = [
        ('PENDIENTE', 'Pendiente de Confirmación'),
        ('CONFIRMADA', 'Confirmada'),
        ('COMPLETADA', 'Completada'),
        ('CANCELADA', 'Cancelada'),
        ('NO_PRESENTADO', 'No Presentado'),
    ]
    
    # Información general
    id_reservacion = models.CharField(max_length=20, unique=True, editable=False)
    usuario = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reservaciones')
    estado = models.CharField(max_length=20, choices=ESTADO_CHOICES, default='PENDIENTE')
    
    # Datos de la reservación
    nombre_cliente = models.CharField(max_length=150)
    email_cliente = models.EmailField()
    telefono_cliente = models.CharField(max_length=20)
    
    # Detalles de la reservación
    fecha_reservacion = models.DateField(help_text='Fecha de la reservación')
    hora_reservacion = models.TimeField(help_text='Hora de la reservación')
    cantidad_personas = models.PositiveIntegerField(help_text='Número de personas')
    numero_mesa = models.PositiveIntegerField(null=True, blank=True, help_text='Número de mesa asignada')
    
    # Información adicional
    notas = models.TextField(blank=True, help_text='Notas especiales (alérgias, preferencias, etc.)')
    notas_internas = models.TextField(blank=True, help_text='Notas internas del restaurante')
    
    # Timestamps
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-fecha_reservacion', '-hora_reservacion']
        verbose_name = 'Reservación'
        verbose_name_plural = 'Reservaciones'
        indexes = [
            models.Index(fields=['usuario', '-fecha_reservacion']),
            models.Index(fields=['estado', '-fecha_reservacion']),
            models.Index(fields=['id_reservacion']),
            models.Index(fields=['fecha_reservacion', 'hora_reservacion']),
        ]
    
    def __str__(self):
        return f"Reservación {self.id_reservacion} - {self.nombre_cliente} ({self.cantidad_personas} personas)"
    
    def save(self, *args, **kwargs):
        # Generar ID único si no existe
        if not self.id_reservacion:
            import uuid
            fecha = timezone.now().strftime('%Y%m%d')
            self.id_reservacion = f"RES-{fecha}-{uuid.uuid4().hex[:8].upper()}"
        
        super().save(*args, **kwargs)
    
    @property
    def es_proxima(self):
        """Retorna True si la reservación es próxima (en los próximos 7 días)"""
        from datetime import timedelta
        hoy = timezone.now().date()
        return hoy <= self.fecha_reservacion <= hoy + timedelta(days=7)
    
    @property
    def es_hoy(self):
        """Retorna True si la reservación es hoy"""
        hoy = timezone.now().date()
        return self.fecha_reservacion == hoy
    
    @property
    def paso_la_hora(self):
        """Retorna True si ya pasó la hora de la reservación"""
        from datetime import datetime, date
        if self.fecha_reservacion < date.today():
            return True
        if self.fecha_reservacion == date.today():
            ahora = datetime.now().time()
            return ahora > self.hora_reservacion
        return False


class Mesa(models.Model):
    """Modelo para las mesas disponibles en el restaurante"""
    
    numero_mesa = models.PositiveIntegerField(unique=True)
    capacidad = models.PositiveIntegerField(help_text='Número de personas que puede acomodar')
    ubicacion = models.CharField(max_length=100, blank=True, help_text='Ubicación en el restaurante (Ej: ventana, rincón)')
    disponible = models.BooleanField(default=True)
    
    class Meta:
        ordering = ['numero_mesa']
        verbose_name = 'Mesa'
        verbose_name_plural = 'Mesas'
    
    def __str__(self):
        return f"Mesa {self.numero_mesa} ({self.capacidad} personas)"
    
    def reservaciones_hoy(self):
        """Obtiene todas las reservaciones para esta mesa hoy"""
        from datetime import date
        hoy = date.today()
        return self.reservacion_set.filter(
            fecha_reservacion=hoy,
            estado__in=['CONFIRMADA', 'COMPLETADA']
        ).order_by('hora_reservacion')


class DisponibilidadRestaurante(models.Model):
    """Modelo para configurar la disponibilidad del restaurante"""
    
    DIA_SEMANA_CHOICES = [
        (0, 'Lunes'),
        (1, 'Martes'),
        (2, 'Miércoles'),
        (3, 'Jueves'),
        (4, 'Viernes'),
        (5, 'Sábado'),
        (6, 'Domingo'),
    ]
    
    dia_semana = models.IntegerField(choices=DIA_SEMANA_CHOICES)
    hora_apertura = models.TimeField(help_text='Hora de apertura')
    hora_cierre = models.TimeField(help_text='Hora de cierre')
    abierto = models.BooleanField(default=True, help_text='¿Está abierto este día?')
    
    class Meta:
        ordering = ['dia_semana']
        verbose_name = 'Disponibilidad'
        verbose_name_plural = 'Disponibilidades'
        unique_together = ['dia_semana']
    
    def __str__(self):
        return f"{self.get_dia_semana_display()} - {self.hora_apertura} a {self.hora_cierre}"


class FechaEspecial(models.Model):
    """Modelo para fechas especiales (cerrados, horarios especiales, etc.)"""
    
    TIPO_CHOICES = [
        ('CERRADO', 'Cerrado'),
        ('HORARIO_ESPECIAL', 'Horario Especial'),
        ('EVENTO', 'Evento Especial'),
    ]
    
    fecha = models.DateField(unique=True)
    tipo = models.CharField(max_length=20, choices=TIPO_CHOICES)
    descripcion = models.CharField(max_length=255)
    hora_apertura = models.TimeField(null=True, blank=True)
    hora_cierre = models.TimeField(null=True, blank=True)
    
    class Meta:
        ordering = ['-fecha']
        verbose_name = 'Fecha Especial'
        verbose_name_plural = 'Fechas Especiales'
    
    def __str__(self):
        return f"{self.fecha} - {self.get_tipo_display()}: {self.descripcion}"

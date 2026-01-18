from django.db import models
from django.contrib.auth.models import AbstractUser
try:
    # Django 3.1+ provides JSONField on models for multiple DB backends
    from django.db.models import JSONField
except Exception:
    # Fallback to postgres specific field if older Django
    from django.contrib.postgres.fields import JSONField

class User(AbstractUser):
    """
    Modelo de usuario personalizado con tres roles:
    - ADMIN: Acceso completo a todas las funcionalidades
    - DEPENDIENTE: Acceso a gestión de menú, productos, pedidos, pagos
    - CLIENTE: Usuario consumidor sin permisos de gestión
    """
    
    ROLE_CHOICES = [
        ('ADMIN', 'Administrador'),
        ('DEPENDIENTE', 'Dependiente'),
        ('CLIENTE', 'Cliente'),
    ]
    
    role = models.CharField(
        max_length=15,
        choices=ROLE_CHOICES,
        default='CLIENTE',
        verbose_name='Rol'
    )
    
    telefono = models.CharField(max_length=15, blank=True, null=True, verbose_name='Teléfono')
    direccion = models.TextField(blank=True, null=True, verbose_name='Dirección')
    fecha_creacion = models.DateTimeField(auto_now_add=True, verbose_name='Fecha de Creación')
    fecha_actualizacion = models.DateTimeField(auto_now=True, verbose_name='Última Actualización')
    
    class Meta:
        verbose_name = 'Usuario'
        verbose_name_plural = 'Usuarios'
        ordering = ['-fecha_creacion']
    
    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"
    
    @property
    def es_admin(self):
        return self.role == 'ADMIN'
    
    @property
    def es_dependiente(self):
        return self.role == 'DEPENDIENTE'
    
    @property
    def es_cliente(self):
        return self.role == 'CLIENTE'


class ActivityLog(models.Model):
    """Registro de actividad simple para trazas de interacción de usuarios."""
    user = models.ForeignKey('User', null=True, blank=True, on_delete=models.SET_NULL, related_name='activity_logs')
    action = models.CharField(max_length=200)
    ip_address = models.CharField(max_length=45, blank=True, null=True)
    user_agent = models.TextField(blank=True, null=True)
    metadata = JSONField(blank=True, null=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"{self.timestamp} - {self.user or 'Anon'} - {self.action}"


class SiteSettings(models.Model):
    """Configuración editable del sitio (contacto). Singleton por conveniencia."""
    telefono = models.CharField(max_length=50, blank=True, null=True)
    correo = models.EmailField(blank=True, null=True)
    direccion = models.TextField(blank=True, null=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Site Setting'
        verbose_name_plural = 'Site Settings'

    def __str__(self):
        return f"SiteSettings (updated: {self.updated_at})"

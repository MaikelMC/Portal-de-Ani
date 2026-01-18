from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    """Configuración del admin para el modelo User personalizado"""
    
    list_display = ['username', 'email', 'first_name', 'last_name', 'role', 'is_active', 'fecha_creacion']
    list_filter = ['role', 'is_active', 'is_staff', 'fecha_creacion']
    search_fields = ['username', 'email', 'first_name', 'last_name', 'telefono']
    ordering = ['-fecha_creacion']
    
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Información adicional', {'fields': ('role', 'telefono', 'direccion')}),
        ('Fechas importantes', {'fields': ('fecha_creacion', 'fecha_actualizacion')}),
    )
    
    readonly_fields = ['fecha_creacion', 'fecha_actualizacion']
    
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ('Información adicional', {
            'fields': ('role', 'telefono', 'direccion', 'email', 'first_name', 'last_name'),
        }),
    )

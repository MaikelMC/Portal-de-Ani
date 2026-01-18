"""
Script para crear un superusuario por defecto para desarrollo
Usuario: admin
Password: admin123
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'portal_ani.settings')
django.setup()

from users.models import User

if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser(
        username='admin',
        email='admin@portaldeani.com',
        password='admin123',
        first_name='Admin',
        last_name='Portal de Ani',
        role='ADMIN'
    )
    print('✅ Superusuario creado exitosamente')
    print('   Usuario: admin')
    print('   Contraseña: admin123')
else:
    print('ℹ️  El usuario admin ya existe')

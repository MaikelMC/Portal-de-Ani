#!/usr/bin/env python
"""
Script para crear usuarios de prueba
4 clientes + 2 dependientes
"""
import os
import django
from datetime import datetime

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "portal_ani.settings")
django.setup()

from django.contrib.auth import get_user_model
import secrets
import string

User = get_user_model()

def generar_contraseña(longitud=12):
    """Generar contraseña segura aleatoria"""
    caracteres = string.ascii_letters + string.digits + "!@#$%^&*"
    return ''.join(secrets.choice(caracteres) for _ in range(longitud))

# Definir usuarios a crear
CLIENTES = [
    {
        'username': 'cliente1',
        'email': 'cliente1@email.com',
        'first_name': 'Juan',
        'last_name': 'Pérez García',
        'is_staff': False,
        'is_superuser': False
    },
    {
        'username': 'cliente2',
        'email': 'cliente2@email.com',
        'first_name': 'María',
        'last_name': 'López Martínez',
        'is_staff': False,
        'is_superuser': False
    },
    {
        'username': 'cliente3',
        'email': 'cliente3@email.com',
        'first_name': 'Carlos',
        'last_name': 'Rodríguez Sánchez',
        'is_staff': False,
        'is_superuser': False
    },
    {
        'username': 'cliente4',
        'email': 'cliente4@email.com',
        'first_name': 'Ana',
        'last_name': 'Fernández Díaz',
        'is_staff': False,
        'is_superuser': False
    }
]

DEPENDIENTES = [
    {
        'username': 'dependiente1',
        'email': 'dependiente1@portaldeani.com',
        'first_name': 'Roberto',
        'last_name': 'Morales Vargas',
        'is_staff': True,
        'is_superuser': False
    },
    {
        'username': 'dependiente2',
        'email': 'dependiente2@portaldeani.com',
        'first_name': 'Patricia',
        'last_name': 'González Flores',
        'is_staff': True,
        'is_superuser': False
    }
]

print("\n" + "="*70)
print("CREANDO USUARIOS DE PRUEBA")
print("="*70)

credenciales = []

# Crear clientes
print("\n[1] CREANDO CLIENTES...")
print("-" * 70)

for cliente in CLIENTES:
    try:
        # Verificar si el usuario ya existe
        if User.objects.filter(username=cliente['username']).exists():
            print(f"⚠️  {cliente['username']} ya existe, omitiendo...")
            continue
        
        # Generar contraseña
        contraseña = generar_contraseña()
        
        # Crear usuario
        usuario = User.objects.create_user(
            username=cliente['username'],
            email=cliente['email'],
            first_name=cliente['first_name'],
            last_name=cliente['last_name'],
            password=contraseña,
            is_staff=cliente['is_staff'],
            is_superuser=cliente['is_superuser']
        )
        
        print(f"✅ {cliente['username']:<20} creado")
        
        # Guardar credenciales
        credenciales.append({
            'tipo': 'CLIENTE',
            'username': cliente['username'],
            'email': cliente['email'],
            'nombre_completo': f"{cliente['first_name']} {cliente['last_name']}",
            'contraseña': contraseña
        })
        
    except Exception as e:
        print(f"❌ Error creando {cliente['username']}: {str(e)}")

# Crear dependientes
print("\n[2] CREANDO DEPENDIENTES (Staff)...")
print("-" * 70)

for dependiente in DEPENDIENTES:
    try:
        # Verificar si el usuario ya existe
        if User.objects.filter(username=dependiente['username']).exists():
            print(f"⚠️  {dependiente['username']} ya existe, omitiendo...")
            continue
        
        # Generar contraseña
        contraseña = generar_contraseña()
        
        # Crear usuario
        usuario = User.objects.create_user(
            username=dependiente['username'],
            email=dependiente['email'],
            first_name=dependiente['first_name'],
            last_name=dependiente['last_name'],
            password=contraseña,
            is_staff=dependiente['is_staff'],
            is_superuser=dependiente['is_superuser']
        )
        
        print(f"✅ {dependiente['username']:<20} creado")
        
        # Guardar credenciales
        credenciales.append({
            'tipo': 'DEPENDIENTE (Staff)',
            'username': dependiente['username'],
            'email': dependiente['email'],
            'nombre_completo': f"{dependiente['first_name']} {dependiente['last_name']}",
            'contraseña': contraseña
        })
        
    except Exception as e:
        print(f"❌ Error creando {dependiente['username']}: {str(e)}")

# Guardar credenciales en archivo
print("\n[3] GUARDANDO CREDENCIALES...")
print("-" * 70)

archivo_credenciales = "CREDENCIALES_USUARIOS_PRUEBA.txt"

with open(archivo_credenciales, 'w', encoding='utf-8') as f:
    f.write("="*80 + "\n")
    f.write("CREDENCIALES DE ACCESO - PORTAL DE ANI\n")
    f.write("="*80 + "\n")
    f.write(f"Generado: {datetime.now().strftime('%d/%m/%Y %H:%M:%S')}\n")
    f.write("="*80 + "\n\n")
    
    # Clientes
    f.write("╔" + "═"*78 + "╗\n")
    f.write("║" + " "*15 + "CLIENTES" + " "*55 + "║\n")
    f.write("╚" + "═"*78 + "╝\n\n")
    
    for i, cred in enumerate(credenciales, 1):
        if cred['tipo'] == 'CLIENTE':
            f.write(f"CLIENTE #{i}\n")
            f.write(f"{'─'*80}\n")
            f.write(f"Nombre Completo:  {cred['nombre_completo']}\n")
            f.write(f"Usuario:          {cred['username']}\n")
            f.write(f"Contraseña:       {cred['contraseña']}\n")
            f.write(f"Email:            {cred['email']}\n")
            f.write(f"Tipo de Cuenta:   {cred['tipo']}\n")
            f.write(f"URL de Acceso:    http://localhost:3000/login\n")
            f.write("\n")
    
    # Dependientes
    f.write("\n")
    f.write("╔" + "═"*78 + "╗\n")
    f.write("║" + " "*15 + "DEPENDIENTES (STAFF)" + " "*42 + "║\n")
    f.write("╚" + "═"*78 + "╝\n\n")
    
    for i, cred in enumerate(credenciales, 1):
        if cred['tipo'] == 'DEPENDIENTE (Staff)':
            f.write(f"DEPENDIENTE #{i}\n")
            f.write(f"{'─'*80}\n")
            f.write(f"Nombre Completo:  {cred['nombre_completo']}\n")
            f.write(f"Usuario:          {cred['username']}\n")
            f.write(f"Contraseña:       {cred['contraseña']}\n")
            f.write(f"Email:            {cred['email']}\n")
            f.write(f"Tipo de Cuenta:   {cred['tipo']}\n")
            f.write(f"URL de Acceso:    http://localhost:3000/admin (si tiene permisos)\n")
            f.write("\n")
    
    f.write("\n")
    f.write("="*80 + "\n")
    f.write("NOTAS IMPORTANTES:\n")
    f.write("="*80 + "\n")
    f.write("• Las contraseñas han sido generadas automáticamente y son seguras\n")
    f.write("• Cada usuario puede cambiar su contraseña después de acceder\n")
    f.write("• Los dependientes tienen acceso al panel de administración\n")
    f.write("• Los clientes solo pueden hacer pedidos desde la tienda\n")
    f.write("• Guarda este archivo en un lugar seguro\n")
    f.write("• ⚠️  No compartas estas credenciales por email sin encriptación\n")
    f.write("="*80 + "\n")

print(f"✅ Credenciales guardadas en: {archivo_credenciales}")

# Resumen
print("\n" + "="*70)
print("RESUMEN")
print("="*70)
print(f"✅ Total de usuarios creados: {len(credenciales)}")
print(f"   • Clientes: {len([c for c in credenciales if c['tipo'] == 'CLIENTE'])}")
print(f"   • Dependientes: {len([c for c in credenciales if c['tipo'] == 'DEPENDIENTE (Staff)'])}")
print(f"\n📄 Archivo de credenciales: {archivo_credenciales}")
print("="*70 + "\n")

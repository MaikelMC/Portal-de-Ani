#!/usr/bin/env python
"""
Test correcto para crear orden - Compatible con Django Shell
Ejecutar: python manage.py shell < test_orden_correcto.py
"""
import os
import django
import json

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "portal_ani.settings")
django.setup()

from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from productos.models import Producto
from pedidos.models import Order

User = get_user_model()

print("\n" + "="*60)
print("TEST: Crear Orden - Script Corregido")
print("="*60)

# 1. Verificar productos disponibles
print("\n[1] Verificando productos disponibles...")
productos = Producto.objects.filter(disponible=True)
if not productos.exists():
    print("   ERROR: No hay productos disponibles")
    print("   Solución: Ir a admin y marcar algún producto como disponible")
    exit(1)

producto = productos.first()
print(f"   ✓ Producto encontrado: {producto.nombre} (ID: {producto.id})")
print(f"     - Disponible: {producto.disponible}")
print(f"     - Stock: {producto.stock}")
print(f"     - Sin límite: {producto.sin_limite_stock}")
print(f"     - en_stock (property): {producto.en_stock}")
print(f"     - Precio: ${producto.precio}")

# 2. Verificar usuario
print("\n[2] Verificando usuario...")
users = User.objects.all()
if not users.exists():
    print("   ERROR: No hay usuarios en la base de datos")
    exit(1)

user = users.first()
print(f"   ✓ Usuario encontrado: {user.username}")

# 3. Preparar datos de orden
print("\n[3] Preparando datos de orden...")
datos_orden = {
    "nombre_cliente": user.get_full_name() or user.username,
    "email_cliente": user.email,
    "items_data": [
        {
            "producto_id": producto.id,
            "nombre_producto": producto.nombre,
            "precio_unitario": float(producto.precio),
            "cantidad": 2,
            "notas": ""
        }
    ],
    "direccion": "Calle Principal 123",
    "barrio": "Centro",
    "ciudad": "La Paz",
    "codigo_postal": "1200",
    "telefono_entrega": "+591 70000000",
    "metodo_pago": "EFECTIVO",
    "notas": "Sin cebolla"
}

print("   Datos a enviar:")
print(json.dumps(datos_orden, indent=6, ensure_ascii=False))

# 4. Crear cliente API y autenticar
print("\n[4] Autenticando usuario...")
client = APIClient()
client.force_authenticate(user=user)
print(f"   ✓ Usuario autenticado: {user.username}")

# 5. Enviar solicitud de crear orden
print("\n[5] Enviando solicitud POST /api/pedidos/ordenes/...")
response = client.post('/api/pedidos/ordenes/', datos_orden, format='json')

print(f"   Status Code: {response.status_code}")
print(f"   Response:")
print(json.dumps(response.data, indent=6, ensure_ascii=False, default=str))

# 6. Evaluar resultado
print("\n[6] Evaluación del resultado:")
print("="*60)

if response.status_code == 201:
    print("✅ ÉXITO - Orden creada correctamente")
    print(f"\nDatos de la orden:")
    print(f"  - ID Pedido: {response.data.get('id_pedido')}")
    print(f"  - Total: ${response.data.get('total')}")
    print(f"  - Estado: {response.data.get('estado')}")
    print(f"  - Dirección: {response.data.get('direccion')}")
    
    # Verificar que se creó en la BD
    orden = Order.objects.get(id=response.data.get('id'))
    print(f"\n✓ Orden verificada en BD:")
    print(f"  - Items: {orden.cantidad_items}")
    print(f"  - Total: ${orden.total}")
    
elif response.status_code == 400:
    print("❌ ERROR 400 - Validación fallida")
    if isinstance(response.data, dict):
        if 'errors' in response.data:
            print("\nErrores especificados:")
            for campo, errores in response.data['errors'].items():
                print(f"  - {campo}: {errores}")
        else:
            print("\nErrores detallados:")
            for campo, error in response.data.items():
                print(f"  - {campo}: {error}")
    else:
        print(f"\n{response.data}")
        
elif response.status_code == 401:
    print("❌ ERROR 401 - No autenticado")
    print(response.data)
    
elif response.status_code == 403:
    print("❌ ERROR 403 - Permiso denegado")
    print(response.data)
    
elif response.status_code == 500:
    print("❌ ERROR 500 - Error del servidor")
    print(response.data)
    
else:
    print(f"❌ ERROR {response.status_code} - Respuesta inesperada")
    print(response.data)

print("\n" + "="*60)

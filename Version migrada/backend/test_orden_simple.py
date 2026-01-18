"""
Script de Prueba - Crear Orden Directamente
Ejecutar: python manage.py shell < test_orden_simple.py
"""

import json
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from productos.models import Producto
from pedidos.models import Order

print("\n" + "="*60)
print("🧪 TEST DIRECTO DE CREACIÓN DE ORDEN")
print("="*60 + "\n")

# 1. Verificar usuario
print("1️⃣  Creando/obteniendo usuario de prueba...")
user, created = User.objects.get_or_create(
    username='testuser',
    defaults={
        'email': 'test@example.com',
        'first_name': 'Test',
        'last_name': 'User'
    }
)
print(f"   ✓ Usuario: {user.username} ({user.email})")
print(f"   ✓ Creado: {created}")

# 2. Verificar productos
print("\n2️⃣  Verificando productos disponibles...")
productos = Producto.objects.filter(en_stock=True)
print(f"   ✓ Productos en stock: {productos.count()}")

if productos.count() == 0:
    print("   ❌ ERROR: No hay productos en stock!")
    print("\n   Solución: Crea un producto con en_stock=True")
    print("\n   Desde shell:")
    print("   >>> from productos.models import Producto")
    print("   >>> p = Producto.objects.first()")
    print("   >>> p.en_stock = True")
    print("   >>> p.save()")
    exit(1)

# 3. Seleccionar producto
producto = productos.first()
print(f"\n3️⃣  Usando producto: {producto.id} - {producto.nombre}")
print(f"   Precio: ${producto.precio_final}")
print(f"   En stock: {producto.en_stock}")

# 4. Preparar datos
print("\n4️⃣  Preparando datos de orden...")
datos_orden = {
    'nombre_cliente': 'Cliente Test',
    'email_cliente': 'cliente@test.com',
    'telefono_entrega': '829-123-4567',
    'direccion': 'Calle Test 123',
    'barrio': 'Centro',
    'ciudad': 'Santiago',
    'codigo_postal': '51000',
    'referencia': 'Frente al parque',
    'metodo_pago': 'EFECTIVO',
    'notas': 'Test',
    'items_data': [
        {
            'producto_id': producto.id,
            'nombre_producto': producto.nombre,
            'cantidad': 2,
            'precio_unitario': float(producto.precio_final),
            'notas': ''
        }
    ]
}

print("   Datos a enviar:")
print(json.dumps(datos_orden, indent=6, default=str))

# 5. Crear cliente API
print("\n5️⃣  Autenticando cliente API...")
client = APIClient()
client.force_authenticate(user=user)
print("   ✓ Autenticado como:", user.username)

# 6. Hacer POST
print("\n6️⃣  Enviando POST a /api/pedidos/ordenes/...")
print("   " + "-"*50)
response = client.post(
    '/api/pedidos/ordenes/',
    datos_orden,
    format='json'
)
print("   " + "-"*50)

# 7. Analizar respuesta
print(f"\n7️⃣  Status Code: {response.status_code}")

if response.status_code == 201:
    print("   ✅ ÉXITO!")
    print("\n   Respuesta:")
    print(json.dumps(response.data, indent=6, default=str))
    
    print(f"\n   ID Pedido: {response.data.get('id_pedido')}")
    print(f"   Estado: {response.data.get('estado')}")
    print(f"   Total: ${response.data.get('total')}")
    print(f"   Items: {len(response.data.get('items', []))}")
    
elif response.status_code == 400:
    print("   ❌ ERROR DE VALIDACIÓN (400)")
    print("\n   Respuesta:")
    print(json.dumps(response.data, indent=6, default=str))
    
    if 'errors' in response.data:
        print("\n   Errores específicos:")
        for campo, errores in response.data['errors'].items():
            print(f"   ❌ {campo}: {errores}")
    
elif response.status_code == 401:
    print("   ❌ NO AUTENTICADO (401)")
    print(response.data)
    
elif response.status_code == 403:
    print("   ❌ PERMISO DENEGADO (403)")
    print(response.data)
    
elif response.status_code == 500:
    print("   ❌ ERROR DEL SERVIDOR (500)")
    print(response.data)
else:
    print(f"   ⚠️  Status inesperado: {response.status_code}")
    print(response.data)

print("\n" + "="*60 + "\n")

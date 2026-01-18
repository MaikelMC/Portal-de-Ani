"""
Script de prueba para el endpoint de creación de órdenes
Ejecutar: python manage.py shell < test_order_creation.py
"""

import json
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from productos.models import Producto

# Crear cliente API
client = APIClient()

# 1. Crear o conseguir un usuario de prueba
user, created = User.objects.get_or_create(
    username='testuser',
    defaults={
        'email': 'test@example.com',
        'first_name': 'Test',
        'last_name': 'User'
    }
)
print(f"Usuario: {user.username} (creado: {created})")

# 2. Autenticar como usuario
client.force_authenticate(user=user)

# 3. Obtener un producto
producto = Producto.objects.first()
if not producto:
    print("ERROR: No hay productos en la base de datos")
    exit(1)

print(f"Producto: {producto.id} - {producto.nombre}")

# 4. Preparar datos de la orden
datos_orden = {
    'nombre_cliente': 'Test Cliente',
    'email_cliente': 'cliente@test.com',
    'telefono_entrega': '829-123-4567',
    'direccion': 'Calle Principal 123',
    'barrio': 'Centro',
    'ciudad': 'Santiago',
    'codigo_postal': '51000',
    'referencia': 'Frente al parque',
    'metodo_pago': 'EFECTIVO',
    'notas': 'Sin cebolla',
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

print("\nDatos enviados:")
print(json.dumps(datos_orden, indent=2, default=str))

# 5. Hacer la solicitud
print("\nEnviando POST a /api/pedidos/ordenes/...")
response = client.post('/api/pedidos/ordenes/', datos_orden, format='json')

print(f"Status Code: {response.status_code}")
print(f"Response:")
print(json.dumps(response.data, indent=2, default=str))

if response.status_code == 201:
    print("\n✓ Orden creada exitosamente!")
    print(f"ID Pedido: {response.data.get('id_pedido')}")
else:
    print("\n✗ Error al crear la orden")

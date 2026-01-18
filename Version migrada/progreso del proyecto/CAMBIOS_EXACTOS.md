# 📝 Cambios Exactos Realizados

## Backend

### Archivo: `backend/pedidos/views.py`

#### Cambio 1: Imports mejorados (Línea 1-5)
```python
# ✅ ANTES:
from rest_framework.exceptions import ValidationError

# ✅ DESPUÉS:
from rest_framework.exceptions import ValidationError, NotFound
from rest_framework import serializers  # Agregado
```

#### Cambio 2: Nuevo método get_object() (Después de get_queryset)
```python
# ✅ AGREGADO:
def get_object(self):
    """Permite buscar por id_pedido además de pk"""
    queryset = self.get_queryset()
    pk = self.kwargs.get(self.lookup_field, None)
    
    # Intentar buscar por id_pedido primero
    try:
        return queryset.get(id_pedido=pk)
    except Order.DoesNotExist:
        pass
    
    # Si no encuentra por id_pedido, buscar por pk
    try:
        return queryset.get(pk=pk)
    except Order.DoesNotExist:
        raise NotFound("Orden no encontrada")
```

#### Cambio 3: Método create() mejorado (Línea ~73)
```python
# ❌ ANTES:
def create(self, request, *args, **kwargs):
    serializer = self.get_serializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    
    try:
        orden = serializer.save()
        output_serializer = OrderDetailSerializer(orden)
        return Response(output_serializer.data, status=status.HTTP_201_CREATED)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

# ✅ DESPUÉS:
def create(self, request, *args, **kwargs):
    serializer = self.get_serializer(data=request.data)
    
    try:
        serializer.is_valid(raise_exception=True)
    except serializers.ValidationError as e:
        return Response(
            {'errors': e.detail if hasattr(e, 'detail') else str(e)},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        orden = serializer.save()
        output_serializer = OrderDetailSerializer(orden)
        return Response(
            output_serializer.data,
            status=status.HTTP_201_CREATED
        )
    except Exception as e:
        print(f"Error al crear orden: {str(e)}")
        import traceback
        traceback.print_exc()
        return Response(
            {'error': f'Error al procesar la orden: {str(e)}'},
            status=status.HTTP_400_BAD_REQUEST
        )
```

#### Cambio 4: Estados en MAYÚSCULA en cancel() (Línea ~140)
```python
# ❌ ANTES:
if orden.estado in ['entregado', 'cancelado']:
    # ...
orden.estado = 'cancelado'

# ✅ DESPUÉS:
if orden.estado in ['ENTREGADO', 'CANCELADO']:
    # ...
orden.estado = 'CANCELADO'
```

#### Cambio 5: Estados en MAYÚSCULA en update_status() (Línea ~167)
```python
# ❌ ANTES:
transiciones_validas = {
    'pendiente': ['confirmada', 'cancelado'],
    'confirmada': ['en_preparacion', 'cancelado'],
    'en_preparacion': ['en_ruta', 'cancelado'],
    'en_ruta': ['entregado', 'cancelado'],
    'entregado': [],
    'cancelado': []
}

# ✅ DESPUÉS:
transiciones_validas = {
    'PENDIENTE': ['CONFIRMADO', 'CANCELADO'],
    'CONFIRMADO': ['PREPARANDO', 'CANCELADO'],
    'PREPARANDO': ['LISTO', 'CANCELADO'],
    'LISTO': ['EN_CAMINO', 'CANCELADO'],
    'EN_CAMINO': ['ENTREGADO', 'CANCELADO'],
    'ENTREGADO': [],
    'CANCELADO': []
}
```

---

### Archivo: `backend/pedidos/serializers.py`

#### Cambio 1: Validación mejorada de items_data (Línea ~166)
```python
# ❌ ANTES:
def validate_items_data(self, value):
    if not value or len(value) == 0:
        raise serializers.ValidationError("Debe incluir al menos un item")
    
    for item in value:
        if not all(k in item for k in ['producto_id', 'cantidad', 'precio_unitario']):
            raise serializers.ValidationError("Campos faltantes")
        
        try:
            cantidad = int(item['cantidad'])
            if cantidad <= 0:
                raise ValueError()
        except:
            raise serializers.ValidationError("Cantidad inválida")

# ✅ DESPUÉS:
def validate_items_data(self, value):
    if not value or len(value) == 0:
        raise serializers.ValidationError("Debe incluir al menos un item en la orden")
    
    for i, item in enumerate(value):
        # Validar campos requeridos
        if not all(k in item for k in ['producto_id', 'cantidad', 'precio_unitario', 'nombre_producto']):
            raise serializers.ValidationError(
                f"Item {i+1}: Cada item debe tener: producto_id, cantidad, precio_unitario, nombre_producto"
            )
        
        # Validar cantidad
        try:
            cantidad = int(item['cantidad'])
            if cantidad <= 0:
                raise ValueError("La cantidad debe ser mayor a 0")
        except (ValueError, TypeError):
            raise serializers.ValidationError(f"Item {i+1}: Cantidad inválida")
        
        # Validar que el producto exista
        try:
            producto_id = int(item['producto_id'])
            producto = Producto.objects.get(id=producto_id)
            if not producto.en_stock:
                raise serializers.ValidationError(
                    f"Item {i+1} ({item['nombre_producto']}): Producto agotado"
                )
        except Producto.DoesNotExist:
            raise serializers.ValidationError(
                f"Item {i+1}: Producto con ID {item['producto_id']} no existe"
            )
        except (ValueError, TypeError):
            raise serializers.ValidationError(
                f"Item {i+1}: producto_id debe ser un número entero"
            )
    
    return value
```

---

## Frontend

### Archivo: `frontend/src/pages/Checkout.jsx`

#### Cambio 1: Imports mejorados (Línea 1-8)
```javascript
// ✅ ANTES:
import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { orderService } from '../services/orderService';
import './Checkout.css';

// ✅ DESPUÉS:
import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';  // ← NUEVO
import { orderService } from '../services/orderService';
import './Checkout.css';
```

#### Cambio 2: Usar useNotification hook (Línea ~12)
```javascript
// ✅ ANTES:
const Checkout = () => {
  const navigate = useNavigate();
  const { cartItems, getTotal, clearCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);

// ✅ DESPUÉS:
const Checkout = () => {
  const navigate = useNavigate();
  const { cartItems, getTotal, clearCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const { showNotification } = useNotification();  // ← NUEVO
```

#### Cambio 3: handleSubmitOrden mejorado (Línea ~103)
```javascript
// ❌ ANTES:
const handleSubmitOrden = async (e) => {
    e.preventDefault();
    setError(null);

    const errores = validarFormulario();
    if (errores.length > 0) {
        setError(errores.join(', '));
        return;
    }

    setLoading(true);

    try {
        const datosOrden = {
            ...formData,
            items_data: cartItems.map(item => ({
                producto_id: item.id,
                nombre_producto: item.nombre,
                cantidad: item.cantidad,
                precio_unitario: parseFloat(item.precio),
                notas: ''
            }))
        };

        const orden = await orderService.crearOrden(datosOrden);
        clearCart();
        navigate(`/order-confirmation/${orden.id_pedido}`, { state: { orden } });
    } catch (err) {
        console.error('Error:', err);
        setError(typeof err === 'string' ? err : 'Error al crear la orden');
    } finally {
        setLoading(false);
    }
};

// ✅ DESPUÉS:
const handleSubmitOrden = async (e) => {
    e.preventDefault();
    setError(null);

    const errores = validarFormulario();
    if (errores.length > 0) {
        const mensajeError = errores.join(', ');
        setError(mensajeError);
        showNotification(`❌ ${errores[0]}`, 'error', 4000);  // ← NUEVO
        return;
    }

    setLoading(true);
    showNotification('Procesando tu orden...', 'info', 5000);  // ← NUEVO

    try {
        const datosOrden = {
            nombre_cliente: formData.nombre_cliente,
            email_cliente: formData.email_cliente,
            telefono_entrega: formData.telefono_entrega,
            direccion: formData.direccion,
            barrio: formData.barrio,
            ciudad: formData.ciudad,
            codigo_postal: formData.codigo_postal,
            referencia: formData.referencia,
            metodo_pago: formData.metodo_pago,
            notas: formData.notas,
            items_data: cartItems.map(item => ({
                producto_id: item.id,
                nombre_producto: item.nombre,
                cantidad: item.cantidad,
                precio_unitario: parseFloat(item.precio),
                notas: ''
            }))
        };

        console.log('Enviando orden:', datosOrden);  // ← NUEVO

        const orden = await orderService.crearOrden(datosOrden);
        
        console.log('Orden creada:', orden);  // ← NUEVO

        clearCart();
        
        showNotification('✓ ¡Orden confirmada exitosamente!', 'success', 4000);  // ← NUEVO

        setTimeout(() => {
            navigate(`/order-confirmation/${orden.id_pedido}`, {
                state: { orden }
            });
        }, 1000);
        
    } catch (err) {
        console.error('Error completo:', err);  // ← NUEVO
        console.error('Error respuesta:', err.response?.data);  // ← NUEVO
        
        let mensajeError = 'Error al crear la orden. Intenta nuevamente.';
        
        // Mejor extracción de error
        if (typeof err === 'string') {
            mensajeError = err;
        } else if (err.response?.data?.error) {
            mensajeError = err.response.data.error;
        } else if (err.response?.data?.detail) {
            mensajeError = err.response.data.detail;
        } else if (err.response?.data?.errors) {  // ← NUEVO
            const errores = Object.values(err.response.data.errors).flat();
            mensajeError = errores.join(', ') || mensajeError;
        } else if (err.response?.data) {
            const errores = Object.values(err.response.data).flat();
            mensajeError = errores.join(', ') || mensajeError;
        }
        
        setError(mensajeError);
        showNotification(`❌ ${mensajeError}`, 'error', 5000);  // ← NUEVO
    } finally {
        setLoading(false);
    }
};
```

---

## Resumen de Cambios

| Archivo | Tipo | Cambios |
|---------|------|---------|
| `views.py` | Backend | 5 cambios - Imports, get_object(), create() mejorado, estados MAYÚSCULA |
| `serializers.py` | Backend | 1 cambio - Validación completa de items |
| `Checkout.jsx` | Frontend | 3 cambios - Imports, hook, handleSubmitOrden mejorado |

**Total**: 9 cambios realizados en 3 archivos

---

## Verificación de Cambios

Para verificar que todos los cambios están en su lugar:

```bash
# En el backend
git diff backend/pedidos/views.py
git diff backend/pedidos/serializers.py

# En el frontend
git diff frontend/src/pages/Checkout.jsx
```

O manualmente verifica:
1. ¿Hay `NotFound` en imports de views.py?
2. ¿Existe método `get_object()` en OrderViewSet?
3. ¿Los estados son MAYÚSCULA en transiciones_validas?
4. ¿Hay validación de Producto.objects.get() en serializer?
5. ¿Hay `showNotification` en Checkout.jsx?
6. ¿Hay console.log() para debugging?
7. ¿Hay `showNotification()` para feedback visual?

# 🔍 Diagnóstico y Solución - Error en Checkout

## Problema Identificado
Cuando el usuario rellena el formulario de checkout y hace click en "Confirmar Orden", no sucede nada y aparece un mensaje de error.

## Causas Encontradas y Soluciones Implementadas

### ❌ Problema 1: Inconsistencia en Estados de Orden (CRÍTICO)
**Ubicación**: `backend/pedidos/views.py` - Línea 147 y líneas 171-181

**Problema**: 
- El modelo `Order` usa estados en MAYÚSCULA: `PENDIENTE`, `CONFIRMADO`, `CANCELADO`
- El código en `OrderViewSet` usaba estados en minúscula: `'pendiente'`, `'cancelado'`
- Esto causaba que las transiciones de estado fallaran silenciosamente

**Solución Implementada**:
✅ Actualicé todos los estados a mayúscula en:
- `cancel()`: Cambió `orden.estado = 'cancelado'` a `orden.estado = 'CANCELADO'`
- `update_status()`: Actualicé diccionario de transiciones válidas:
  ```python
  'PENDIENTE': ['CONFIRMADO', 'CANCELADO'],
  'CONFIRMADO': ['PREPARANDO', 'CANCELADO'],
  'PREPARANDO': ['LISTO', 'CANCELADO'],
  'LISTO': ['EN_CAMINO', 'CANCELADO'],
  'EN_CAMINO': ['ENTREGADO', 'CANCELADO'],
  'ENTREGADO': [],
  'CANCELADO': []
  ```
- Validaciones de permisos: Cambió `['entregado', 'cancelado']` a `['ENTREGADO', 'CANCELADO']`

---

### ❌ Problema 2: El Frontend Envía `id_pedido` pero el Backend Busca por `pk`
**Ubicación**: `backend/pedidos/views.py` - Método `retrieve()`

**Problema**:
- El frontend navega a `/order-confirmation/{orden.id_pedido}` (ej: `PED-20260117-ABC12345`)
- Pero el `ViewSet` esperaba un `pk` numérico (ID de base de datos)
- Resultado: Cuando tries acceder a la orden, retorna 404

**Solución Implementada**:
✅ Override del método `get_object()` para buscar en ambos:
```python
def get_object(self):
    """Permite buscar por id_pedido además de pk"""
    queryset = self.get_queryset()
    pk = self.kwargs.get(self.lookup_field, None)
    
    # Intentar buscar por id_pedido primero
    try:
        return queryset.get(id_pedido=pk)
    except Order.DoesNotExist:
        pass
    
    # Si no encuentra, buscar por pk (id numérico)
    try:
        return queryset.get(pk=pk)
    except Order.DoesNotExist:
        raise NotFound("Orden no encontrada")
```

---

### ❌ Problema 3: Validación Incompleta de Items
**Ubicación**: `backend/pedidos/serializers.py` - `OrderCreateSerializer.validate_items_data()`

**Problema**:
- No validaba si el `producto_id` existía en la BD
- No validaba si el producto estaba en stock
- Mensajes de error genéricos sin contexto del item

**Solución Implementada**:
✅ Mejora de validación con verificaciones:
```python
# Valida que producto existe
try:
    producto_id = int(item['producto_id'])
    producto = Producto.objects.get(id=producto_id)
    if not producto.en_stock:
        raise serializers.ValidationError(f"Item {i+1}: Producto agotado")
except Producto.DoesNotExist:
    raise serializers.ValidationError(f"Item {i+1}: Producto no existe")
```

---

### ❌ Problema 4: Manejo Pobre de Errores en Validación
**Ubicación**: `backend/pedidos/views.py` - Método `create()`

**Problema**:
- Cuando `serializer.is_valid()` fallaba, no retornaba mensaje claro
- Las excepciones no se capturaban correctamente
- El usuario veía error genérico sin saber qué validación falló

**Solución Implementada**:
✅ Mejorado el manejo de excepciones:
```python
try:
    serializer.is_valid(raise_exception=True)
except serializers.ValidationError as e:
    return Response(
        {'errors': e.detail},
        status=status.HTTP_400_BAD_REQUEST
    )

try:
    orden = serializer.save()
    # ... éxito ...
except Exception as e:
    print(f"Error: {str(e)}")
    return Response(
        {'error': f'Error al procesar: {str(e)}'},
        status=status.HTTP_400_BAD_REQUEST
    )
```

---

### ❌ Problema 5: Frontend No Mostraba Errores Detallados
**Ubicación**: `frontend/src/pages/Checkout.jsx` - Método `handleSubmitOrden()`

**Problema**:
- Los errores del servidor no se mostraban correctamente
- Sin logging de depuración
- Sin notificaciones visuales del resultado

**Solución Implementada**:
✅ Mejorado el handling de errores y agregadas notificaciones:
```javascript
// Mejor extracción de errores
if (typeof err === 'string') {
  mensajeError = err;
} else if (err.response?.data?.error) {
  mensajeError = err.response.data.error;
} else if (err.response?.data?.detail) {
  mensajeError = err.response.data.detail;
} else if (err.response?.data?.errors) {
  mensajeError = Object.values(err.response.data.errors).flat().join(', ');
}

// Integración con sistema de notificaciones
showNotification(`❌ ${mensajeError}`, 'error', 5000);
showNotification('✓ ¡Orden confirmada exitosamente!', 'success', 4000);
```

✅ Agregadas notificaciones de progreso:
```javascript
showNotification('Procesando tu orden...', 'info', 5000);
```

✅ Mejor logging para debugging:
```javascript
console.error('Error completo:', err);
console.error('Error respuesta:', err.response?.data);
```

---

## 🔧 Cambios Realizados por Archivo

### Backend
| Archivo | Cambios |
|---------|---------|
| `pedidos/views.py` | ✅ Estados a MAYÚSCULA, override get_object(), mejorado create(), mejor handling de errores |
| `pedidos/serializers.py` | ✅ Validación de producto_id, verificación de stock, mensajes con contexto |

### Frontend
| Archivo | Cambios |
|---------|---------|
| `Checkout.jsx` | ✅ Import useNotification, mejor handling de errores, notificaciones visuales, logging mejorado |

---

## 🧪 Cómo Verificar que Funciona

### 1. Test Backend (Django Shell)
```bash
cd backend
python manage.py shell < test_order_creation.py
```

Debería mostrar:
```
Status Code: 201
✓ Orden creada exitosamente!
ID Pedido: PED-20260117-ABC12345
```

### 2. Test Frontend Manual
1. Abre `/menu`
2. Agrega productos al carrito
3. Navega a `/checkout`
4. Rellena el formulario correctamente
5. Haz click en "Confirmar Orden"

**Esperado**:
- Notificación: "Procesando tu orden..."
- Notificación: "✓ ¡Orden confirmada exitosamente!"
- Redirección a `/order-confirmation/PED-XXXXXXXX-XXXXXXXX`

### 3. Test de Errores Intencionales
Para verificar que los errores se muestran correctamente:

**Error 1: Teléfono inválido (< 8 dígitos)**
- Rellena: `829-12`
- Haz click en "Confirmar"
- Esperado: Notificación roja con "Teléfono inválido"

**Error 2: Dirección muy corta**
- Rellena: `Calle`
- Haz click en "Confirmar"
- Esperado: Notificación roja con "Dirección inválida"

**Error 3: Producto agotado**
- Agrega un producto agotado (que tenga `en_stock=False`)
- Haz click en "Confirmar"
- Esperado: Notificación roja con "Producto agotado"

---

## 📋 Checklist de Verificación

Antes de cerrar como "resuelto":
- [ ] Crear orden con datos válidos funciona (Status 201)
- [ ] La orden se guarda correctamente en BD
- [ ] El `id_pedido` se genera y es único
- [ ] El usuario puede ver su orden en `/order-confirmation/{id_pedido}`
- [ ] Los errores se muestran con mensajes claros
- [ ] Las notificaciones aparecen en pantalla
- [ ] No hay errores en console del navegador
- [ ] No hay errores en logs del servidor

---

## 🐛 Posibles Problemas Aún No Resueltos

Si después de esto todavía no funciona:

1. **¿Las migraciones están al día?**
   ```bash
   python manage.py migrate
   ```

2. **¿El servidor de desarrollo está reiniciado?**
   ```bash
   python manage.py runserver
   ```

3. **¿Hay productos en la base de datos con `en_stock=True`?**
   ```python
   python manage.py shell
   >>> from productos.models import Producto
   >>> Producto.objects.filter(en_stock=True).count()
   ```

4. **¿El token del usuario está válido?**
   - Comprueba que el usuario está autenticado antes de ir a checkout

5. **¿Hay logs en el servidor?**
   - Mira la consola de `python manage.py runserver`
   - Busca errores o excepciones

---

## 📝 Notas para Próximas Mejoras

1. Agregar logging estructurado (LogStash)
2. Enviar email de confirmación de orden
3. Integración con pasarela de pagos
4. Sistema de notificaciones SMS
5. Webhook para actualizar estado de orden
6. Rate limiting para crear órdenes

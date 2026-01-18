# 🔍 Debugging del Error 400 - Guía Paso a Paso

## 📋 Cambios Realizados para Mejor Debugging

He mejorado el manejo de errores tanto en frontend como en backend para que veamos exactamente qué está fallando:

### Backend (`pedidos/views.py` y `serializers.py`)
✅ Agregados logs detallados que mostrarán:
- Datos recibidos del cliente
- Validación de cada item
- Mensajes de error específicos

### Frontend (`services/orderService.js` y `Checkout.jsx`)
✅ Mejor extracción de errores que mostrará:
- Tipo de error (validación, conexión, servidor, etc.)
- Mensaje específico
- Logs en console para debugging

---

## 🚀 Pasos para Identificar el Error 400

### Paso 1: Reiniciar Servidores

**Terminal 1 - Backend:**
```bash
cd "C:\Users\Maikel De Arma\Desktop\Ptojects\Portal de Ani\Version migrada\backend"
python manage.py runserver
```

Espera a ver:
```
Starting development server at http://127.0.0.1:8000/
```

**Terminal 2 - Frontend:**
```bash
cd "C:\Users\Maikel De Arma\Desktop\Ptojects\Portal de Ani\Version migrada\frontend"
npm run dev
```

Espera a ver:
```
Local: http://localhost:5173/
```

---

### Paso 2: Abrir DevTools

1. Abre http://localhost:5173
2. Presiona **F12** (o Ctrl+Shift+I)
3. Ve a la pestaña **Console**

---

### Paso 3: Hacer el Checkout

1. Ve a `/menu`
2. Agrega productos al carrito
3. Ve a `/checkout`
4. Rellena el formulario
5. Haz click "Confirmar Orden"

---

### Paso 4: Observar Logs en Console del Navegador

**Deberías ver algo como:**

```javascript
📤 Enviando datos al servidor: {
  nombre_cliente: "Tu Nombre",
  email_cliente: "tu@email.com",
  items_data: [
    {
      producto_id: 1,
      nombre_producto: "Pan",
      cantidad: 2,
      precio_unitario: 2.5
    }
  ],
  ...
}

Error config: {...}
Error status: 400
Error data: {
  errors: {
    items_data: ["Item 1: Producto con ID 1 no existe"]
  }
}
```

---

### Paso 5: Observar Logs en Terminal del Backend

**Terminal de `python manage.py runserver` mostrará:**

```
==================================================
🔵 POST /pedidos/ordenes/
Usuario: testuser
Datos recibidos: {
  'nombre_cliente': 'Tu Nombre',
  'email_cliente': 'tu@email.com',
  'items_data': [
    {
      'producto_id': 1,
      'nombre_producto': 'Pan',
      'cantidad': 2,
      'precio_unitario': 2.5
    }
  ],
  ...
}
==================================================

🔍 Validando items_data...
   Cantidad de items: 1
   Item 1: {'producto_id': 1, 'nombre_producto': 'Pan', 'cantidad': 2, 'precio_unitario': 2.5}
   
❌ Error de validación: {'items_data': ['Item 1: Producto con ID 1 no existe']}
```

---

## 🐛 Errores Comunes y Cómo Arreglarlos

### Error 1: "Producto con ID X no existe"

**Causa**: El `producto_id` que envía el frontend no existe en la BD.

**Solución**:
1. Abre Django Shell:
   ```bash
   cd backend
   python manage.py shell
   
   >>> from productos.models import Producto
   >>> Producto.objects.all().values('id', 'nombre', 'en_stock')
   <QuerySet [{'id': 1, 'nombre': 'Pan de Queso', 'en_stock': True}, ...]>
   ```

2. Verifica que los IDs que ves en el carrito coincidan
3. Si no hay productos, crea algunos o asegúrate que `en_stock=True`

---

### Error 2: "Producto agotado"

**Causa**: El producto está marcado como `en_stock=False`

**Solución**:
1. En Django Shell:
   ```bash
   >>> from productos.models import Producto
   >>> p = Producto.objects.get(id=1)
   >>> p.en_stock = True
   >>> p.save()
   ```

2. O desde el admin de Django:
   - Ve a http://127.0.0.1:8000/admin
   - Busca el producto
   - Marca "En Stock"

---

### Error 3: "Campos faltantes"

**Causa**: El frontend no está enviando todos los campos requeridos

**Esperado en cada item:**
```javascript
{
  producto_id: 123,           // ✅ Número entero
  nombre_producto: "Pan",      // ✅ String
  cantidad: 2,                 // ✅ Número entero
  precio_unitario: 2.5         // ✅ Número decimal
}
```

**Solución**:
- Verifica que ProductCard esté enviando todos estos campos
- Busca en `frontend/src/components/ProductCard.jsx`

---

### Error 4: "Cantidad inválida"

**Causa**: El campo `cantidad` no es un número o es ≤ 0

**Solución**:
```javascript
// ❌ Incorrecto
cantidad: "2"    // String, debe ser número
cantidad: 0      // Cero o negativo

// ✅ Correcto
cantidad: 2      // Número entero positivo
```

---

### Error 5: "Precio inválido"

**Causa**: El campo `precio_unitario` no es un número o es negativo

**Solución**:
```javascript
// ❌ Incorrecto
precio_unitario: "2.5"    // String
precio_unitario: -5       // Negativo

// ✅ Correcto
precio_unitario: 2.5      // Número decimal positivo
```

---

## 📊 Estructura de Datos Esperada

### Lo que el frontend DEBE enviar:

```javascript
{
  // Datos del cliente
  nombre_cliente: "Juan Pérez",
  email_cliente: "juan@example.com",
  telefono_entrega: "829-123-4567",
  
  // Dirección
  direccion: "Calle Principal 123",
  barrio: "Centro",
  ciudad: "Santiago",
  codigo_postal: "51000",
  referencia: "Frente al parque",
  
  // Pago
  metodo_pago: "EFECTIVO",
  notas: "Sin cebolla",
  
  // IMPORTANTE: Array de items
  items_data: [
    {
      producto_id: 1,
      nombre_producto: "Pan de Queso",
      cantidad: 2,
      precio_unitario: 2.50,
      notas: ""
    }
  ]
}
```

### Validaciones en el Backend:

| Campo | Requerido | Tipo | Validación |
|-------|-----------|------|-----------|
| `nombre_cliente` | ✅ | string | No vacío |
| `email_cliente` | ✅ | string | Email válido |
| `telefono_entrega` | ✅ | string | Min 8 caracteres |
| `direccion` | ✅ | string | Min 5 caracteres |
| `barrio` | ✅ | string | No vacío |
| `metodo_pago` | ✅ | string | EFECTIVO, TARJETA, etc |
| `items_data` | ✅ | array | Al menos 1 item |
| `items_data[].producto_id` | ✅ | integer | Existe en BD |
| `items_data[].cantidad` | ✅ | integer | > 0 |
| `items_data[].precio_unitario` | ✅ | float | ≥ 0 |

---

## 🔍 Cómo Leer los Logs

### En la Consola del Navegador (F12):

```javascript
// 1. Datos enviados
📤 Enviando datos al servidor: { ... }

// 2. Si error de conexión
Error de conexión: Network Error

// 3. Si error 400 de validación
Error status: 400
Error data: { items_data: ["Item 1: ..."] }

// 4. Si error 401 (no autenticado)
Error status: 401
Error data: { detail: "Invalid token" }

// 5. Si error 500 (servidor)
Error status: 500
Error data: { error: "Internal server error" }
```

### En la Terminal del Backend:

```
==================================================
🔵 POST /pedidos/ordenes/
Usuario: testuser
Datos recibidos: {...}
==================================================

🔍 Validando items_data...
   Cantidad de items: 1
   Item 1: {...}
   ✓ Producto encontrado: Pan
✅ Todos los items son válidos

✅ Orden creada: PED-20260117-ABC12345

==================================================
```

---

## ✅ Cuando Funciona Correctamente

### Console del Navegador:
```javascript
📤 Enviando datos al servidor: {...}
✅ Respuesta del servidor: {
  id_pedido: "PED-20260117-ABC12345",
  estado: "PENDIENTE",
  total: 25.50,
  items: [...]
}
```

### Terminal del Backend:
```
==================================================
🔵 POST /pedidos/ordenes/
Usuario: testuser
...
✅ Orden creada: PED-20260117-ABC12345
```

### Página:
- ✅ Notificación verde: "✓ ¡Orden confirmada exitosamente!"
- ✅ Redirige a `/order-confirmation/PED-xxx`

---

## 🆘 Si Aún No Funciona

1. **Captura la consola completa** (todos los logs)
2. **Captura los logs del servidor** (terminal del backend)
3. **Verifica que:**
   - ✅ El servidor backend está corriendo
   - ✅ El servidor frontend está corriendo
   - ✅ Estás en la URL correcta
   - ✅ Hay productos en la BD con `en_stock=True`
   - ✅ Estás autenticado (verifica localStorage en DevTools)

4. **Ejecuta este comando en backend:**
   ```bash
   python manage.py shell
   
   >>> from productos.models import Producto
   >>> Producto.objects.filter(en_stock=True).count()
   >>> from pedidos.models import Order
   >>> Order.objects.all().count()
   ```

---

## 📝 Checklis de Verificación

Marca los que se cumplan:

- [ ] Backend se inicia sin errores
- [ ] Frontend se inicia sin errores
- [ ] Puedo ver logs en console del navegador
- [ ] Puedo ver logs en terminal del backend
- [ ] El error dice exactamente qué está mal
- [ ] El error es específico (no genérico)
- [ ] Entiendo el mensaje de error
- [ ] Sé cómo arreglarlo

Si todos están marcados ✅, comparte los logs y podré ayudarte a resolver el problema específico.

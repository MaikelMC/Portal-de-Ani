# 📖 Guía de Uso - El Portal de Ani

## 🚀 Inicio Rápido

### 1. Iniciar el Backend
```bash
cd "c:\Users\Maikel De Arma\Desktop\Ptojects\Portal de Ani\Version migrada\backend"
python manage.py runserver
# El servidor estará en http://127.0.0.1:8000
```

### 2. Iniciar el Frontend
```bash
cd "c:\Users\Maikel De Arma\Desktop\Ptojects\Portal de Ani\Version migrada\frontend"
npm run dev
# La app estará en http://localhost:5173
```

---

## 👤 Cuentas de Prueba

### Admin
- **Email:** admin@example.com
- **Password:** admin123

### Usuario Regular
- **Email:** cliente@example.com
- **Password:** cliente123

---

## 📋 Flujo de Uso

### 1. Registro e Inicio de Sesión
1. Ir a http://localhost:5173
2. Click en "Registrarse"
3. Completar formulario con datos
4. Click en "Crear Cuenta"
5. Ir a "Iniciar Sesión"
6. Ingresar email y password

### 2. Navegar por el Menú
1. Click en "Menú" en la navegación
2. Ver productos disponibles
3. Filtrar por categoría
4. Buscar por nombre
5. Ver detalles del producto

### 3. Hacer una Compra
1. En el menú, hacer click en un producto
2. Seleccionar cantidad
3. Click en "+ Agregar al Carrito"
4. Ver el carrito (icono 🛒 en la navbar)
5. Click en "Ir al Checkout"
6. Ingresar dirección de entrega
7. Click en "Confirmar Pedido"
8. Ver confirmación con timeline

### 4. Ver Mis Pedidos
1. Click en "Mis Pedidos" en la navbar
2. Ver historial de pedidos
3. Ver detalles de cada pedido
4. Ver estado de entrega

### 5. Hacer una Reservación
1. Click en "Mis Reservaciones" en la navbar
2. Click en "+ Nueva Reservación"
3. Rellenar datos personales
4. Seleccionar fecha (hoy a 30 días)
5. Seleccionar hora (se cargan según disponibilidad)
6. Seleccionar cantidad de personas (1-10)
7. Agregar notas especiales (opcional)
8. Click en "Confirmar Reservación"

### 6. Gestionar Reservaciones
1. Ir a "Mis Reservaciones"
2. Ver lista de todas las reservaciones
3. Filtrar por estado (Pendiente, Confirmada, etc.)
4. Editar reservación (solo estado PENDIENTE)
5. Cancelar reservación con motivo
6. Ver próximas reservaciones con indicador

---

## 🔧 Panel de Administración

### Acceder al Admin
1. Ir a http://127.0.0.1:8000/admin
2. Iniciar sesión con cuenta admin
3. Ver todas las opciones de gestión

### Gestionar Productos
1. Click en "Productos"
2. Ver listado de productos
3. Click en un producto para editar
4. Cambiar nombre, descripción, precio, imagen
5. Click en "Guardar"

### Gestionar Órdenes
1. Click en "Órdenes"
2. Ver todas las órdenes
3. Cambiar estado (PENDIENTE → CONFIRMADA → EN_ENTREGA → ENTREGADA)
4. Ver detalles del cliente
5. Ver artículos de la orden

### Gestionar Reservaciones
1. Click en "Reservaciones"
2. Ver todas las reservaciones
3. Cambiar estado (PENDIENTE → CONFIRMADA → COMPLETADA)
4. Ver información del cliente
5. Ver notas especiales
6. Usar acciones: Marcar como confirmada, completada, etc.

### Gestionar Mesas
1. Click en "Mesas"
2. Ver todas las mesas
3. Editar número, capacidad, ubicación
4. Activar/desactivar mesa
5. Ver reservaciones del día

### Configurar Disponibilidad
1. Click en "Disponibilidad"
2. Ver horarios por día de semana
3. Editar horas de apertura/cierre
4. Activar/desactivar día

### Gestionar Fechas Especiales
1. Click en "Fechas Especiales"
2. Crear fecha especial (cerrado, horario especial, evento)
3. Establecer horarios especiales
4. Ver próximas fechas especiales

---

## 📱 Funcionalidades por Rol

### Cliente (CLIENTE)
- ✅ Ver productos en el menú
- ✅ Hacer compras
- ✅ Ver mis pedidos
- ✅ Ver estado de entrega
- ✅ Hacer reservaciones
- ✅ Ver mis reservaciones
- ✅ Cancelar mis reservaciones

### Admin (ADMIN)
- ✅ Todas las funcionalidades de Cliente
- ✅ Gestionar productos
- ✅ Gestionar órdenes
- ✅ Gestionar reservaciones
- ✅ Gestionar mesas
- ✅ Gestionar horarios
- ✅ Gestionar fechas especiales
- ✅ Ver todas las órdenes/reservaciones
- ✅ Cambiar estado de órdenes/reservaciones

### Dependiente (DEPENDIENTE)
- ✅ Todas las funcionalidades de Cliente
- ✅ Ver todas las órdenes
- ✅ Ver todas las reservaciones

---

## 🎨 Funcionalidades Frontend

### Navbar
- Logo clickeable vuelve a inicio
- Links a todas las secciones
- Carrito con contador
- Usuario y rol mostrado
- Responsive en mobile

### Carrito
- Agregar productos
- Cambiar cantidad
- Eliminar productos
- Ver total
- Ir al checkout

### Filtros de Menú
- Filtrar por categoría
- Buscar por nombre
- Mostrar/ocultar filtros

### Formas de Pago (Phase 5)
- Compra directa (sin pago)
- (Phase 7: Integración Stripe/PayPal)

### Validaciones
- Email válido
- Teléfono válido (8+ dígitos)
- Dirección requerida
- Cantidad válida
- Fecha futura
- Hora no pasada

---

## ⚙️ Configuración

### Cambiar URL del Backend
En `frontend/src/services/`:
```javascript
// authService.js, productService.js, etc.
const API_BASE_URL = 'http://127.0.0.1:8000/api/';
```

### Cambiar Horarios de Restaurante
En Django admin:
1. Ir a Disponibilidad Restaurante
2. Editar cada día
3. Cambiar horas de apertura/cierre

### Agregar Mesas Nuevas
En Django admin:
1. Ir a Mesas
2. Click en "Agregar Mesa"
3. Ingresar número, capacidad, ubicación
4. Guardar

### Crear Fechas Especiales
En Django admin:
1. Ir a Fechas Especiales
2. Click en "Agregar Fecha Especial"
3. Seleccionar tipo (Cerrado, Horario Especial, Evento)
4. Ingresar fecha y descripción
5. Si es horario especial, ingresar horas
6. Guardar

---

## 🐛 Troubleshooting

### Error: "Cannot connect to backend"
- Verificar que el backend esté corriendo en http://127.0.0.1:8000
- Verificar CORS en settings.py
- Revisar consola del navegador para más detalles

### Error: "Token expired"
- Hacer logout y login nuevamente
- El token se guarda en localStorage

### Error: "Page not found"
- Verificar que estés en la ruta correcta
- Revisar que la página existe en App.jsx

### Productos no cargan
- Verificar que hay productos en la base de datos
- Revisar en Django admin: Productos

### Horarios no disponibles
- Verificar que la disponibilidad está configurada
- Revisar que no hay fecha especial de cierre
- Revisar que la hora está dentro del horario de restaurante

### No puedo cancelar reservación
- Solo se pueden cancelar reservaciones en estado PENDIENTE o CONFIRMADA
- No se pueden cancelar COMPLETADAS, CANCELADAS o NO_PRESENTADO

---

## 📊 Datos de Prueba

### Mesas Predefinidas
- Mesa 1: 2 personas (Ventana)
- Mesa 2: 2 personas (Ventana)
- Mesa 3: 4 personas (Centro)
- Mesa 4: 4 personas (Centro)
- Mesa 5: 4 personas (Centro)
- Mesa 6: 6 personas (Fondo)
- Mesa 7: 6 personas (Fondo)
- Mesa 8: 8 personas (Fondo)
- Mesa 9: 2 personas (Barra)
- Mesa 10: 4 personas (Terraza)

### Horarios Predefinidos
- Lunes a Jueves: 11:00 - 22:00
- Viernes: 11:00 - 23:00
- Sábado: 12:00 - 23:00
- Domingo: 12:00 - 22:00

---

## 💡 Tips & Trucos

### Para Admins
- Usa las acciones en lote en el admin
- Filtra por estado para gestionar mejor
- Las próximas reservaciones tienen indicador visual
- Las ordenes con estado EN_ENTREGA muestran usuario en rojo

### Para Clientes
- Puedes hacer reservaciones con hasta 30 días de anticipación
- Los horarios se cargan automáticamente según disponibilidad
- Puedes dejar notas especiales (alergias, preferencias)
- Tus órdenes tienen timeline visual del progreso

### General
- Los IDs se generan automáticamente con fecha y hora
- Las fechas de creación se guardan automáticamente
- El carrito se guarda en localStorage
- Los datos se validan en frontend Y backend

---

## 📞 Soporte

Para reportar problemas o sugerencias, revisa:
1. La consola del navegador (F12)
2. Los logs del servidor Django
3. La documentación en README.md

---

**Última actualización:** Phase 6 completado
**Versión:** 1.0 (Phases 1-6)

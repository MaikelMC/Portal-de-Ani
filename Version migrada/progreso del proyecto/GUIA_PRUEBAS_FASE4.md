# 🧪 GUÍA DE PRUEBA - FASE 4: MENÚ DE PRODUCTOS

**Fecha:** 17 de Enero, 2026

---

## 🚀 Inicio Rápido

### Terminal 1: Backend
```powershell
cd "C:\Users\Maikel De Arma\Desktop\Ptojects\Portal de Ani\Version migrada\backend"
python manage.py runserver
```

### Terminal 2: Frontend
```powershell
cd "C:\Users\Maikel De Arma\Desktop\Ptojects\Portal de Ani\Version migrada\frontend"
npm run dev
```

### Acceso
- **Frontend:** http://localhost:5173
- **Backend:** http://127.0.0.1:8000
- **Admin:** http://127.0.0.1:8000/admin (admin/admin123)

---

## ✅ Checklist de Pruebas

### 1️⃣ Navegación Básica
- [ ] Acceder a http://localhost:5173
- [ ] Hacer clic en "Menú" en la navbar
- [ ] Ver la página de menú cargarse
- [ ] Ver grid de productos

### 2️⃣ Carga de Datos
- [ ] Productos se cargan correctamente (10 total)
- [ ] Categorías se muestran en filtros (5 total)
- [ ] Precios se muestran correctamente
- [ ] Imágenes se cargan o muestran placeholder

### 3️⃣ Filtros - Categoría
- [ ] Seleccionar "Café" → ver solo productos de café
- [ ] Seleccionar "Postres" → ver solo postres
- [ ] Seleccionar "Todas las categorías" → ver todos
- [ ] Contador de productos actualiza

### 4️⃣ Filtros - Búsqueda
- [ ] Escribir "café" → filtrar productos con "café"
- [ ] Escribir "brownie" → filtrar brownies
- [ ] Escribir "xyz" → mostrar "No se encontraron productos"
- [ ] Limpiar búsqueda → mostrar todos nuevamente

### 5️⃣ Filtros - Precio
- [ ] Establecer rango $2 - $4 → ver solo productos en ese rango
- [ ] Ajustar slider mínimo → actualiza filtro
- [ ] Ajustar slider máximo → actualiza filtro
- [ ] Valor mostrado en "Rango de Precio" actualiza

### 6️⃣ Filtros - Ofertas
- [ ] Hacer clic en "Solo productos en oferta"
- [ ] Ver solo 4 productos (Café con Leche, Croissant, Sándwich, Tiramisú)
- [ ] Desmarcar → mostrar todos

### 7️⃣ Filtros - Nuevos
- [ ] Hacer clic en "Solo productos nuevos"
- [ ] Ver solo 3 productos (Cappuccino, Brownie, Frappé)
- [ ] Desmarcar → mostrar todos

### 8️⃣ Badges en Tarjetas
- [ ] Ver badge "🎁 Descuento" en productos con oferta
- [ ] Ver badge "🆕 Nuevo" en productos nuevos
- [ ] Ver badge "⚠️ Stock bajo" en productos con poco stock
- [ ] Badge "Agotado" en productos sin stock

### 9️⃣ Modal de Detalles
- [ ] Hacer clic en "Ver Detalles" en cualquier producto
- [ ] Modal abre suavemente
- [ ] Mostrar imagen del producto
- [ ] Mostrar nombre, categoría, descripción
- [ ] Mostrar precio (con descuento si aplica)
- [ ] Ver información nutricional (si existe)
- [ ] Ver alérgenos (si existen)
- [ ] Ver ingredientes (si existen)
- [ ] Ver galería de imágenes (si existen múltiples)

### 🔟 Carrito - Agregar Productos
- [ ] Abrir modal de producto
- [ ] Hacer clic en "🛒 Agregar al Carrito"
- [ ] Modal cierra automáticamente
- [ ] Ver badge con número en botón del carrito (🛒 1)
- [ ] Badge debe estar visible en rojo en navbar

### 1️⃣1️⃣ Carrito - Ver Dropdown
- [ ] Hacer clic en botón del carrito (🛒 1)
- [ ] Dropdown abre mostrando producto agregado
- [ ] Ver nombre, precio, cantidad
- [ ] Ver subtotal del producto
- [ ] Ver total del carrito
- [ ] Ver miniatura de la imagen

### 1️⃣2️⃣ Carrito - Modificar Cantidad
- [ ] En el dropdown, hacer clic en botón "+"
- [ ] Cantidad debe incrementarse
- [ ] Total debe actualizarse
- [ ] Hacer clic en botón "-"
- [ ] Cantidad debe decrementarse
- [ ] Total debe actualizarse

### 1️⃣3️⃣ Carrito - Agregar Más Productos
- [ ] Cerrar dropdown (click fuera)
- [ ] Agregar 2-3 productos más diferentes
- [ ] Badge del carrito debe mostrar cantidad total (ej: 🛒 5)
- [ ] Abrir dropdown → ver todos los productos
- [ ] Total debe ser la suma de todos

### 1️⃣4️⃣ Carrito - Eliminar Producto
- [ ] Abrir dropdown del carrito
- [ ] Hacer clic en "✕" de un producto
- [ ] Producto debe desaparecer
- [ ] Total debe actualizarse
- [ ] Badge debe actualizarse

### 1️⃣5️⃣ Carrito - Limpiar
- [ ] Abrir dropdown
- [ ] Hacer clic en "Limpiar Carrito"
- [ ] Todos los productos deben desaparecer
- [ ] Badge debe desaparecer
- [ ] Ver mensaje "El carrito está vacío"

### 1️⃣6️⃣ Carrito - Persistencia
- [ ] Agregar algunos productos
- [ ] Recargar la página (F5)
- [ ] Los productos deben seguir en el carrito (localStorage)
- [ ] Cerrar navegador y abrir nuevamente
- [ ] Los productos deben persistir

### 1️⃣7️⃣ Responsive Mobile
- [ ] Abrir DevTools (F12)
- [ ] Cambiar a vista móvil (iPhone 12)
- [ ] Menú debe responder bien
- [ ] Grid de productos debe ser 2-3 columnas
- [ ] Filtros deben estar accesibles
- [ ] Modal debe verse bien en móvil
- [ ] Carrito debe ser funcional

### 1️⃣8️⃣ Responsive Tablet
- [ ] Cambiar a vista de tablet (iPad)
- [ ] Layout debe adaptarse correctamente
- [ ] Grid debe ser 3-4 columnas
- [ ] Todo funcional y bien presentado

### 1️⃣9️⃣ Combinación de Filtros
- [ ] Seleccionar "Postres" + precio $3-$5 + "Solo ofertas"
- [ ] Debe mostrar solo Croissant (postres en oferta en rango de precio)
- [ ] Cambiar combo a otra combinación
- [ ] Funcionamiento correcto con múltiples filtros activos

### 2️⃣0️⃣ Paginación
- [ ] Si hay más de 12 productos, deben aparecer botones de paginación
- [ ] Hacer clic en "Siguiente" → ir a página 2
- [ ] Hacer clic en "Anterior" → volver a página 1
- [ ] Buttons deshabilitados cuando no hay siguiente/anterior

### 2️⃣1️⃣ Sin Resultados
- [ ] Escribir algo que no existe (ej: "asdfghjkl")
- [ ] Ver "No se encontraron productos"
- [ ] Ver botón "Limpiar Filtros"
- [ ] Hacer clic en "Limpiar Filtros"
- [ ] Volver a ver todos los productos

### 2️⃣2️⃣ Errores
- [ ] Desconectar backend
- [ ] Recargar página de menú
- [ ] Debe mostrar mensaje de error
- [ ] Conectar backend nuevamente
- [ ] Recargar → debe funcionar

### 2️⃣3️⃣ Performance
- [ ] Búsqueda debe ser instantánea (sin lag)
- [ ] Filtros deben actualizarse suavemente
- [ ] Modal debe abrir sin retrasos
- [ ] Transiciones deben ser fluidas

### 2️⃣4️⃣ Navegación
- [ ] De "Menú" ir a "Inicio"
- [ ] De "Inicio" volver a "Menú"
- [ ] El carrito debe persistir entre páginas
- [ ] Hacer login/logout y volver a menú
- [ ] Carrito debe persistir por usuario (localStorage)

---

## 🎯 Casos de Prueba Específicos

### Caso 1: Usuario nuevo compra un producto
1. Ir a Menú sin autenticarse
2. Buscar "Capuchino"
3. Ver detalles
4. Agregar al carrito
5. Ver carrito con producto
6. Actualizar página
7. Carrito debe persistir
8. **Resultado esperado:** ✅ Funciona

### Caso 2: Filtrar ofertas por categoría
1. Seleccionar "Postres"
2. Activar "Solo ofertas"
3. Debe mostrar solo "Croissant" (el único postre en oferta)
4. **Resultado esperado:** ✅ 1 producto mostrado

### Caso 3: Búsqueda + Filtro de precio
1. Escribir "café"
2. Establecer rango $2-$4
3. Debe mostrar "Café Espresso" y "Café con Leche"
4. **Resultado esperado:** ✅ 2 productos

### Caso 4: Ver información completa de producto
1. Buscar "Brownie"
2. Ver detalles
3. Ver alérgenos, ingredientes, calorías
4. Ver galería de imágenes (si tiene)
5. **Resultado esperado:** ✅ Toda info visible

---

## 🔍 Validaciones de Datos

### Precios Correctos
- Café Espresso: $2.50
- Café con Leche: $3.00 (oferta) de $3.50
- Cappuccino: $4.00
- Croissant: $3.25 (oferta) de $3.75
- Brownie: $4.50
- Jugo: $3.00
- Sándwich: $4.99 (oferta) de $5.50
- Desayuno: $8.99
- Frappé: $4.50
- Tiramisú: $5.49 (oferta) de $5.99

### Ofertas Correctas (4)
1. Café con Leche (20% descuento)
2. Croissant (13% descuento)
3. Sándwich (9% descuento)
4. Tiramisú (8% descuento)

### Nuevos Correctos (3)
1. Cappuccino
2. Brownie Artesanal
3. Frappé de Vainilla

---

## 📱 Atajos de Desarrollador

### DevTools Firefox/Chrome
```
F12 → Abre DevTools
Ctrl+Shift+M → Vista responsiva
Ctrl+Shift+K → Console
Ctrl+Shift+I → Inspector
```

### Console para pruebas
```javascript
// Ver carrito en localStorage
localStorage.getItem('cart')

// Limpiar carrito
localStorage.removeItem('cart')

// Ver estado de autenticación
localStorage.getItem('access_token')
```

---

## 🐛 Bugs Comunes a Verificar

- [ ] Carrito vacío después de recargar página
- [ ] Imágenes rotas (deben mostrar placeholder)
- [ ] Filtros no se resetean correctamente
- [ ] Búsqueda no funciona con mayúsculas
- [ ] Modal no cierra con tecla Escape
- [ ] Responsive no se adapta en tablets
- [ ] Cantidad en carrito se vuelve negativa
- [ ] Precios no se redondean correctamente

---

## ✨ Características Extras a Verificar

- [ ] Animaciones al abrir modal (slide up)
- [ ] Hover effects en tarjetas (lift effect)
- [ ] Transiciones suaves en filtros
- [ ] Loading spinner mientras carga
- [ ] Badges con colores diferenciados
- [ ] Paleta de colores café consistente
- [ ] Tipografía coherente
- [ ] Espaciado uniforme

---

## 📊 Resumen de Pruebas

```
Total de casos: 24
Mínimo a pasar: 20 (83%)
Objetivo: 24 (100%)
```

---

## ✅ Aprobación Final

**Cuando todos los checkmarks estén llenos:**
- ✅ Fase 4 completada exitosamente
- ✅ Lista para proceder a Fase 5
- ✅ Sistema de pedidos puede comenzar

---

**¡Gracias por las exhaustivas pruebas!** 🎉

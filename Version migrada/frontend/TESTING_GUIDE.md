# Testing & Verificación - Sistema de Notificaciones y UX

## 🧪 Guía de Testing Manual

### Ambiente Requerido
- Servidor frontend: `npm run dev` (Vite)
- Servidor backend: Django corriendo
- Base de datos: Conectada y con productos

---

## Test 1: Notificaciones Toast

### Pasos
1. Navega a `/menu`
2. Ve cualquier página que tenga componente ProductCard
3. Busca un producto en stock
4. Haz click en "🛒 Agregar al Carrito"

### Verificar
- ✅ Aparece un toast en top-right con:
  - Texto: "✓ [Nombre Producto] agregado al carrito"
  - Fondo: Gradiente marrón (#8B4513)
  - Icono de cerrar (✕) funcional
  - Animación suave slide-in desde la derecha
- ✅ Desaparece automáticamente después de 3 segundos
- ✅ Si haces click en otro producto rápido, se apilan las notificaciones
- ✅ El botón (✕) cierra manualmente si haces click

### Esperado
```
┌─ Top-Right ─────────────────┐
│ ┌────────────────────────┐  │
│ │ ✓ "Pan de Queso"       │  │  ← Notificación
│ │ agregado al carrito  ✕ │  │     con gradiente marrón
│ └────────────────────────┘  │
└─────────────────────────────┘
```

---

## Test 2: Botón "Agregar al Carrito" en ProductCard

### Pasos
1. Navega a `/menu`
2. Observa las tarjetas de productos (ProductCard)
3. Verifica que cada tarjeta tenga DOS botones

### Verificar
- ✅ Botón 1: "Ver Detalles" (marrón, gradiente #8B4513)
- ✅ Botón 2: "🛒 Agregar al Carrito" (verde/cyan, gradiente #4ecdc4)
- ✅ Botón 2 está DEBAJO del botón 1 (separación visual)
- ✅ Al hover, ambos botones cambian color ligeramente
- ✅ Si el producto está agotado, AMBOS botones aparecen deshabilitados (gris)
- ✅ Al hacer click en Agregar Carrito:
  - El producto se agrega al carrito
  - Aparece notificación confirmando
  - El badge del carrito en navbar sube (+1)

### Esperado (Desktop)
```
Product Card:
┌──────────────────────────────┐
│     [Producto Imagen]        │
│                              │
│ Nombre del Producto          │
│ Categoría: Pan               │
│ $ 2.50 (o $ 2.00 si oferta)  │
│ ✓ Disponible                 │
│                              │
│   ┌──────────────────────┐   │
│   │   Ver Detalles       │   │  ← Marrón
│   └──────────────────────┘   │
│   ┌──────────────────────┐   │
│   │🛒 Agregar al Carrito │   │  ← Verde/Cyan (NUEVO)
│   └──────────────────────┘   │
└──────────────────────────────┘
```

### Esperado (Mobile)
```
Buttons apilados verticalmente con margen menor
┌──────────────────┐
│ Button 1 (pequeño)
├──────────────────┤
│ Button 2 (pequeño)
└──────────────────┘
```

---

## Test 3: Cierre Automático del CartDropdown

### Pasos - Parte A: Click Fuera (Cerrar)
1. Haz click en el botón del carrito (🛒) en navbar
   - El dropdown debe abrirse
2. Haz click en cualquier parte del contenido (Main Area)
   - El dropdown debe cerrarse automáticamente
3. Vuelve a abrir el carrito
4. Haz click en el footer
   - El dropdown debe cerrarse

### Pasos - Parte B: Toggle (Mantener Abierto)
1. Carrito abierto
2. Haz click en el botón del carrito (🛒) nuevamente
   - El dropdown debe cerrarse (toggle)
3. Haz click en botón carrito otra vez
   - El dropdown debe abrirse (toggle)

### Pasos - Parte C: Interacción Interna (Mantener Abierto)
1. Carrito abierto con items
2. Haz click en botones dentro del dropdown:
   - Botón + (aumentar cantidad)
   - Botón − (disminuir cantidad)
   - Botón ✕ (eliminar item)
   - El dropdown debe PERMANECER abierto

### Verificar
- ✅ Click fuera del dropdown → Cierra ✓
- ✅ Click en botón carrito → Toggle (abre/cierra) ✓
- ✅ Click dentro del dropdown → NO cierra ✓
- ✅ Event listener se limpia (sin memory leaks)

### Esperado
```
Estado 1: Cerrado
┌─────────────────────────┐
│ NAVBAR          [🛒]    │  ← Solo icono visible
├─────────────────────────┤
│ CONTENT (expandido)     │

Estado 2: Abierto
┌─────────────────────────┐
│ NAVBAR          [🛒]    │
├─────────────────────────┤
│   ╔═════════════════╗   │
│   ║ Carrito Items   ║   │  ← Dropdown desplegado
│   ║ Botones Ctrl    ║   │
│   ╚═════════════════╝   │
│ CONTENT (reducido)      │

Estado 3: Después de Click Fuera
┌─────────────────────────┐
│ NAVBAR          [🛒]    │  ← Volvió a cerrar
├─────────────────────────┤
│ CONTENT (expandido)     │
```

---

## Test 4: Integración Completa (Flujo E2E)

### Escenario: Usuario Compra 3 Productos

#### Pasos
1. Navega a `/menu`
2. Busca 3 productos diferentes
3. Producto 1: Click "🛒 Agregar al Carrito"
   - Verifica notificación
   - Verifica badge carrito = 1
4. Producto 2: Click "🛒 Agregar al Carrito"
   - Verifica notificación
   - Verifica badge carrito = 2
5. Producto 3: Click "🛒 Agregar al Carrito"
   - Verifica notificación
   - Verifica badge carrito = 3
6. Haz click en el botón carrito (🛒)
   - Verifica que los 3 productos están en el dropdown
7. Haz click fuera del dropdown
   - Verifica que se cierra automáticamente
8. Abre carrito nuevamente
9. Prueba aumentar cantidad de un producto (+)
   - Verifica que el total se actualiza
   - Verifica que el carrito PERMANECE abierto
10. Haz click en "Continuar Compra"
    - Debe navegar a `/checkout`

#### Verificar
- ✅ Todas las notificaciones aparecen correctamente
- ✅ El contador del carrito es correcto (1, 2, 3)
- ✅ Los precios se suman correctamente
- ✅ El carrito se abre/cierra según esperado
- ✅ La transición a checkout funciona

---

## Test 5: Casos Especiales

### Caso 1: Agregar Mismo Producto Dos Veces
1. Producto A: "Agregar al Carrito"
2. Mismo Producto A: "Agregar al Carrito" otra vez
3. **Esperado**: El producto aparece una sola vez con cantidad = 2, NO dos filas

### Caso 2: Producto Agotado
1. Busca un producto con `en_stock = False`
2. **Esperado**: 
   - Badge "Agotado" en la tarjeta
   - Botones "Ver Detalles" y "Agregar Carrito" deshabilitados (gris)
   - Click no hace nada

### Caso 3: Producto con Oferta
1. Busca un producto con `tiene_oferta = True`
2. **Verificar**:
   - Badge "-X%" en tarjeta
   - Precio original tachado, precio oferta en rojo
   - Al agregar al carrito, se agrega con precio de oferta

### Caso 4: Multiple Notificaciones Simultáneas
1. Agrega 3 productos muy rápidamente (en 1 segundo)
2. **Esperado**: Se apilan 3 notificaciones verticalmente
3. Cada una desaparece después de 3 segundos

### Caso 5: Responsive Mobile
1. Abre en navegador mobile (F12, responsive mode)
2. **Verificar**:
   - ProductCard botones se adaptan (más pequeños)
   - Notificaciones se ven completas sin overflow
   - CartDropdown es funcional
   - Spacing es adecuado

---

## 🔍 Verificación de Código

### Imports Requeridos
- ✅ `frontend/src/App.jsx`: Importa NotificationProvider y NotificationContainer
- ✅ `frontend/src/components/ProductCard.jsx`: Importa CartContext y useNotification
- ✅ `frontend/src/components/CartDropdown.jsx`: Importa useRef, useEffect, useContext

### Context Exports
- ✅ `NotificationContext.jsx`: Exporta NotificationProvider y useNotification
- ✅ `CartContext.jsx`: Exporta setCartOpen en el value

### CSS Clases
- ✅ `.notification-container`: Fixed top-right
- ✅ `.notification-success`: Gradiente marrón
- ✅ `.product-add-cart-btn`: Gradiente verde/cyan
- ✅ `@keyframes slideIn`: Animación entrada

---

## 📋 Checklist Final

### Core Features
- [ ] Notificaciones toast aparecen y desaparecen
- [ ] ProductCard tiene 2 botones
- [ ] CartDropdown cierra con click fuera
- [ ] CartDropdown abre/cierra con click en botón
- [ ] CartDropdown NO cierra con click interno

### Visual & UX
- [ ] Colores coinciden con especificación (marrón, verde, rojo)
- [ ] Animaciones son suaves (sin saltos)
- [ ] Spacing y tamaños son consistentes
- [ ] Responsive en todos los tamaños (mobile, tablet, desktop)

### Integraciones
- [ ] Badge del carrito se actualiza correctamente
- [ ] Productos se agregan al CartContext
- [ ] localStorage persiste el carrito
- [ ] Rutas funcionan (/menu, /checkout, etc.)

### Browser Compatibility
- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Edge
- [ ] Mobile browsers

---

## 🐛 Debugging Tips

Si algo no funciona:

### Notificaciones no aparecen
```javascript
// En browser console:
console.log('Notification Context exists?', 
  document.querySelector('.notification-container'));
```

### Botón "Agregar al Carrito" no se ve
```javascript
// Verificar que ProductCard tenga el import:
import { CartContext } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';
```

### CartDropdown no cierra
```javascript
// Verificar que el dropdownRef esté conectado al JSX:
<div className="cart-dropdown" ref={dropdownRef}>
```

### Memory Leak en Event Listener
```javascript
// Verificar cleanup en useEffect:
return () => {
  document.removeEventListener('mousedown', handleClickOutside);
};
```

---

## 📊 Performance Metrics (Goals)

- Notificación render time: < 100ms
- CartDropdown close on click: < 50ms
- ProductCard re-render: < 200ms
- No memory leaks (EventListeners limpios)

---

## 🚀 Deploy Checklist

Antes de hacer push a producción:
- [ ] Todos los tests manuales pasaron
- [ ] No hay console errors
- [ ] No hay console warnings
- [ ] Build de producción completa (`npm run build`)
- [ ] No hay tamaño de bundle añadido significativo
- [ ] Funciona en navegador de cliente real

# ✅ FASE 3 COMPLETADA - Modelos de Backend para Productos

## 🎯 Objetivo
Crear la estructura completa para gestionar productos, categorías y stock en la cafetería.

## ✅ Lo que se ha implementado

### Backend - Modelos Django

#### 1. **Modelo Categoria**
```python
- nombre (único)
- descripcion
- imagen
- activa (boolean)
- orden (para ordenar en el frontend)
- timestamps
```
Propiedades:
- `cantidad_productos` - Cuenta los productos disponibles en la categoría

#### 2. **Modelo Producto**
```python
- nombre
- descripcion
- categoria (FK a Categoria)
- precio
- precio_oferta (para promociones)
- imagen
- tamaño (UNICO, PEQUEÑO, MEDIANO, GRANDE)
- stock (cantidad disponible)
- stock_minimo (para alertas)
- sin_limite_stock (para productos como café)
- disponible
- destacado
- nuevo
- ingredientes
- alergenos
- calorias
- tiempo_preparacion
- timestamps
```
Propiedades y métodos:
- `precio_final` - Retorna precio_oferta si existe, sino precio normal
- `tiene_oferta` - Verifica si hay descuento
- `porcentaje_descuento` - Calcula % de descuento
- `en_stock` - Verifica disponibilidad
- `stock_bajo` - Alerta de stock bajo
- `reducir_stock(cantidad)` - Reduce el stock
- `aumentar_stock(cantidad)` - Aumenta el stock

#### 3. **Modelo ImagenProducto**
```python
- producto (FK a Producto)
- imagen
- descripcion
- orden
```
Para agregar múltiples imágenes a cada producto

### Backend - API REST

#### Endpoints Disponibles

**CATEGORÍAS:**
- `GET /api/categorias/` - Listar categorías
- `GET /api/categorias/{id}/` - Detalle de categoría
- `GET /api/categorias/{id}/productos/` - Productos de una categoría
- `POST /api/categorias/` - Crear categoría (Admin/Dependiente)
- `PUT /api/categorias/{id}/` - Actualizar categoría (Admin/Dependiente)
- `DELETE /api/categorias/{id}/` - Eliminar categoría (Admin/Dependiente)

**PRODUCTOS:**
- `GET /api/productos/` - Listar productos
- `GET /api/productos/?categoria=1` - Filtrar por categoría
- `GET /api/productos/?destacado=true` - Productos destacados
- `GET /api/productos/?nuevo=true` - Productos nuevos
- `GET /api/productos/?en_oferta=true` - Productos en oferta
- `GET /api/productos/?precio_min=2&precio_max=10` - Rango de precios
- `GET /api/productos/{id}/` - Detalle de producto
- `GET /api/productos/destacados/` - Top productos destacados
- `GET /api/productos/nuevos/` - Top productos nuevos
- `GET /api/productos/ofertas/` - Productos en oferta
- `GET /api/productos/stock_bajo/` - Alertas de stock bajo (Admin/Dependiente)
- `GET /api/productos/buscar/?q=espresso` - Búsqueda avanzada
- `POST /api/productos/` - Crear producto (Admin/Dependiente)
- `PUT /api/productos/{id}/` - Actualizar producto (Admin/Dependiente)
- `PATCH /api/productos/{id}/` - Actualizar parcial
- `POST /api/productos/{id}/actualizar_stock/` - Actualizar stock (Admin/Dependiente)
- `DELETE /api/productos/{id}/` - Eliminar producto (Admin/Dependiente)

**IMÁGENES:**
- `GET /api/imagenes/?producto=1` - Imágenes de un producto
- `POST /api/imagenes/` - Subir imagen (Admin/Dependiente)
- `DELETE /api/imagenes/{id}/` - Eliminar imagen (Admin/Dependiente)

### Backend - Admin de Django

Panel completo con:
- Vista de categorías con filtros y búsqueda
- Vista de productos con indicadores visuales:
  - Precios con descuento resaltado
  - Alertas de stock bajo
  - Preview de imágenes
- Inline para agregar imágenes adicionales
- Búsqueda por múltiples campos

### Backend - Permisos

Sistema de permisos personalizado:
- `IsAdminOrDependiente` - Lectura/escritura solo para Admin y Dependiente
- `IsAdminOnly` - Solo para Admin
- `IsAdminOrDependienteOrReadOnly` - Lectura para todos, escritura solo Admin/Dependiente

### Backend - Datos de Prueba

Script `load_test_data.py` con 10 productos de prueba:
- 3 Cafés (Espresso, Café con Leche, Cappuccino)
- 3 Postres (Croissant, Brownie, Tiramisú)
- 2 Bebidas (Jugo, Frappé)
- 1 Snack (Sándwich)
- 1 Desayuno completo

Todos con precios, descripciones, ingredientes, alérgenos y calorías

### Frontend - Servicios

Servicio `productosService.js` con métodos para:

**Categorías:**
- `obtenerCategorias()`
- `obtenerCategoria(id)`
- `obtenerProductosPorCategoria(id)`
- `crearCategoria(data)`
- `actualizarCategoria(id, data)`
- `eliminarCategoria(id)`

**Productos:**
- `obtenerProductos(filtros)` - Con filtros: categoria, destacado, nuevo, en_oferta, precio_min, precio_max, search, ordering
- `obtenerProducto(id)`
- `crearProducto(data)`
- `actualizarProducto(id, data)`
- `actualizarProductoParcial(id, data)`
- `eliminarProducto(id)`

**Acciones Especiales:**
- `obtenerProductosDestacados()`
- `obtenerProductosNuevos()`
- `obtenerOferta()`
- `obtenerProductosStockBajo()`
- `buscarProductos(query)`
- `actualizarStock(id, datos)` - Puede aumentar, reducir o establecer stock

**Imágenes:**
- `obtenerImagenesProducto(productoId)`
- `subirImagen(productoId, data)`
- `eliminarImagen(id)`

### Características Principales

✅ **Control de Stock Flexible:**
- Stock limitado o ilimitado por producto
- Stock mínimo configurable
- Alertas de stock bajo
- Métodos para aumentar/reducir/establecer stock

✅ **Sistema de Ofertas:**
- Precio regular y precio de oferta
- Cálculo automático de % de descuento
- Filtro de productos en oferta

✅ **Búsqueda Avanzada:**
- Búsqueda por nombre, descripción, ingredientes
- Filtros por categoría, precio, estado
- Búsqueda por al menos 2 caracteres

✅ **Información Nutricional:**
- Ingredientes
- Alérgenos
- Calorías
- Tiempo de preparación

✅ **Administración Eficiente:**
- Admin de Django completo y visual
- Indicadores de estado y alertas
- Preview de imágenes
- Búsqueda rápida

## 📊 Estructura de Carpetas

```
backend/
├── productos/
│   ├── models.py          (Categoria, Producto, ImagenProducto)
│   ├── serializers.py     (Serializers para API)
│   ├── views.py           (ViewSets para API)
│   ├── permissions.py     (Permisos personalizados)
│   ├── urls.py            (URLs para productos)
│   ├── admin.py           (Panel de administración)
│   └── migrations/
└── load_test_data.py      (Script de datos de prueba)
```

## 🗄️ Base de Datos

Tablas creadas:
- `productos_categoria`
- `productos_producto`
- `productos_imagenproducto`

Relaciones:
- Categoria ←→ Producto (1:N)
- Producto ←→ ImagenProducto (1:N)

## 🔌 Ejemplo de Uso de la API

### Listar productos con filtros:
```
GET /api/productos/?categoria=1&destacado=true&precio_max=5
```

### Obtener producto completo:
```
GET /api/productos/1/
```
Retorna: nombre, descripción, categoría, precios, stock, oferta, ingredientes, alérgenos, calorías, tiempo, imágenes

### Actualizar stock:
```
POST /api/productos/1/actualizar_stock/
{
  "cantidad": 10,
  "operacion": "aumentar"  // aumentar, reducir, establecer
}
```

### Buscar productos:
```
GET /api/productos/buscar/?q=espresso
```

## 📝 Datos de Prueba Precargados

10 productos listos para usar:
1. Café Espresso
2. Café con Leche (con oferta)
3. Cappuccino
4. Croissant de Chocolate (con oferta)
5. Brownie Artesanal
6. Jugo Natural de Naranja
7. Sándwich de Jamón y Queso (con oferta)
8. Desayuno Ejecutivo
9. Frappé de Vainilla
10. Tiramisú (con oferta)

Todos con:
- Descripciones completas
- Precios realistas
- Imágenes (preparadas para subida)
- Ingredientes detallados
- Información de alérgenos
- Calorías
- Tiempo de preparación

## 🚀 Próxima Fase (Fase 4)

**Frontend - Página de Menú y Productos**
- Componente de grid de productos
- Tarjeta de producto con detalles
- Filtros y búsqueda en el frontend
- Carrito de compras (básico)
- Página individual de producto
- Integración con API de productos

## ✨ Notas Importantes

- El filtrado es seguro: solo muestra productos disponibles a clientes
- Los permisos están bien separados: lectura pública, escritura solo staff
- Las imágenes se suben a carpetas organizadas por tipo
- Los productos pueden existir sin límite de stock (café, bebidas)
- El sistema está listo para pasarela de pago
- Las búsquedas son case-insensitive y búsqueda de texto completo

---
**Fecha**: 17 de enero de 2026
**Status**: ✅ FASE 3 COMPLETADA

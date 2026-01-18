# 🚀 INSTRUCCIONES DE EJECUCIÓN - FASE 3 COMPLETADA

## Estado: 3 Fases Completadas ✅

Fase 1: Configuración ✅
Fase 2: Autenticación ✅  
Fase 3: Productos ✅ **COMPLETADA**
Fase 4: Frontend Menú ⏳
Fases 5-9: Pendientes ⏳

---

## 📦 Estructura del Proyecto

```
Version migrada/
├── backend/
│   ├── portal_ani/          # Proyecto Django
│   ├── users/               # App de usuarios
│   ├── productos/           # App de productos (NUEVA)
│   ├── pedidos/             # App de pedidos (vacía)
│   ├── reservaciones/       # App de reservaciones (vacía)
│   ├── manage.py
│   ├── load_test_data.py   # Script para cargar datos
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   └── productosService.js  # NUEVO
│   │   └── context/
│   └── package.json
└── Documentación completa
```

---

## 🔧 Instalación y Configuración

### 1️⃣ Backend - Primera vez

**Paso 1: Crear migraciones (ya hecho)**
```bash
cd "Version migrada\backend"
python manage.py makemigrations
```

**Paso 2: Aplicar migraciones (ya hecho)**
```bash
python manage.py migrate
```

**Paso 3: Crear superusuario (ya hecho)**
```bash
python load_test_data.py
# O manualmente:
# python manage.py createsuperuser
```

**Paso 4: Cargar datos de prueba (ya hecho)**
```bash
python load_test_data.py
```

### 2️⃣ Frontend - Primera vez

**Paso 1: Instalar dependencias (ya hecho)**
```bash
cd "Version migrada\frontend"
npm install
```

Las dependencias incluyen:
- react
- react-dom
- react-router-dom
- axios

---

## 🚀 Ejecutar la Aplicación

### Opción 1: Usando Scripts de PowerShell

**Terminal 1 - Backend:**
```powershell
.\start_backend.ps1
```

**Terminal 2 - Frontend:**
```powershell
.\start_frontend.ps1
```

### Opción 2: Manual

**Terminal 1 - Backend:**
```powershell
cd "Version migrada\backend"
python manage.py runserver
```

**Terminal 2 - Frontend:**
```powershell
cd "Version migrada\frontend"
npm run dev
```

---

## 🌐 Acceder a la Aplicación

### Frontend
- **URL:** http://localhost:5173
- **Acceso:** Público (sin autenticación)

### Backend API
- **URL:** http://127.0.0.1:8000/api
- **Productos:** http://127.0.0.1:8000/api/productos/
- **Categorías:** http://127.0.0.1:8000/api/categorias/

### Admin Django
- **URL:** http://127.0.0.1:8000/admin/
- **Usuario:** admin
- **Contraseña:** admin123

---

## 📊 Probar la API

### Con Postman o curl

**Obtener todos los productos:**
```bash
curl http://127.0.0.1:8000/api/productos/
```

**Obtener productos destacados:**
```bash
curl http://127.0.0.1:8000/api/productos/destacados/
```

**Buscar productos:**
```bash
curl "http://127.0.0.1:8000/api/productos/buscar/?q=cafe"
```

**Filtrar por categoría:**
```bash
curl "http://127.0.0.1:8000/api/productos/?categoria=1"
```

**Filtrar por precio:**
```bash
curl "http://127.0.0.1:8000/api/productos/?precio_min=2&precio_max=5"
```

---

## ✨ Características Disponibles

### 📦 Gestión de Productos
- ✅ Ver catálogo completo
- ✅ Filtrar por categoría
- ✅ Filtrar por rango de precios
- ✅ Ver productos destacados
- ✅ Ver productos nuevos
- ✅ Ver productos en oferta
- ✅ Búsqueda avanzada
- ✅ Ver información nutricional
- ✅ Ver alérgenos

### 👥 Gestión de Usuarios
- ✅ Registrarse
- ✅ Iniciar sesión
- ✅ Ver perfil
- ✅ Editar perfil
- ✅ Cambiar contraseña
- ✅ Cerrar sesión

### 🔐 Control de Acceso
- ✅ Rutas protegidas
- ✅ Roles diferenciados
- ✅ Admin/Dependiente: Crear/editar/eliminar productos
- ✅ Admin/Dependiente: Gestionar stock
- ✅ Clientes: Ver productos

### 🎛️ Admin de Django
- ✅ Gestión visual de productos
- ✅ Gestión de categorías
- ✅ Alertas de stock bajo
- ✅ Visualización de ofertas
- ✅ Búsqueda completa

---

## 📝 Datos de Prueba Disponibles

**Categorías:**
1. Café
2. Postres
3. Bebidas
4. Snacks
5. Desayunos

**Productos:**
1. Café Espresso - $2.50
2. Café con Leche - $3.00 (oferta) / $3.50
3. Cappuccino - $4.00 (nuevo)
4. Croissant de Chocolate - $3.25 (oferta) / $3.75
5. Brownie Artesanal - $4.50 (nuevo)
6. Jugo Natural de Naranja - $3.00
7. Sándwich de Jamón y Queso - $4.99 (oferta) / $5.50
8. Desayuno Ejecutivo - $8.99
9. Frappé de Vainilla - $4.50 (nuevo)
10. Tiramisú - $5.49 (oferta) / $5.99

---

## 🔍 Probar en el Admin

1. Acceder a: http://127.0.0.1:8000/admin/
2. Iniciar sesión:
   - Usuario: admin
   - Contraseña: admin123
3. Explorar:
   - **Usuarios:** Ver roles (Admin, Dependiente, Cliente)
   - **Categorías:** Ver todas las categorías
   - **Productos:** Ver con indicadores visuales de precio, stock y ofertas

---

## 🛠️ Si Algo No Funciona

### Error: "No se puede conectar al backend"
```bash
# Verificar que el backend está corriendo
# Verificar que está en puerto 8000
# Verificar que las URLs en api.js apuntan a http://127.0.0.1:8000
```

### Error: "Puerto 8000 en uso"
```bash
# Cambiar a otro puerto
python manage.py runserver 8001

# Luego actualizar en frontend:
# services/api.js -> const API_URL = 'http://127.0.0.1:8001/api'
```

### Error: "Módulos no encontrados"
```bash
# Reinstalar dependencias del backend
pip install -r requirements.txt

# Reinstalar dependencias del frontend
npm install
```

### Error: "Migraciones no aplicadas"
```bash
python manage.py migrate
```

---

## 📚 Documentación Incluida

Archivos de documentación disponibles:
- `README.md` - Instrucciones generales
- `FASE1_COMPLETADA.md` - Detalles Fase 1
- `FASE2_COMPLETADA.md` - Detalles Fase 2
- `FASE3_COMPLETADA.md` - Detalles Fase 3 ✅
- `ESTADO_DEL_PROYECTO.md` - Resumen completo
- `INSTRUCCIONES_FASE3.md` - Este archivo

---

## 🎯 Próxima Fase: Fase 4

**Fase 4: Frontend - Menú y Productos**

Se implementará:
1. Página de menú/catálogo
2. Componente de tarjeta de producto
3. Filtros en el frontend
4. Búsqueda en tiempo real
5. Página de detalle de producto
6. Carrito de compras básico

---

## 💡 Tips Útiles

### Cargar más datos de prueba
```bash
# Editar load_test_data.py y agregar más productos
python load_test_data.py
```

### Crear usuario de prueba
```bash
python manage.py createsuperuser
# Username: testuser
# Email: test@example.com
# Password: pass123
```

### Ver todas las rutas disponibles
```bash
python manage.py show_urls
```

### Reiniciar base de datos (⚠️ CUIDADO - Borra todo)
```bash
# Eliminar db.sqlite3
# Luego:
python manage.py migrate
python load_test_data.py
```

---

## 📞 Comandos Útiles

```bash
# Backend
python manage.py runserver              # Ejecutar servidor
python manage.py makemigrations         # Crear migraciones
python manage.py migrate                # Aplicar migraciones
python manage.py check                  # Verificar configuración
python manage.py shell                  # Shell interactivo

# Frontend
npm run dev                             # Ejecutar servidor de desarrollo
npm run build                           # Crear build para producción
npm run preview                         # Vista previa del build
npm install [paquete]                   # Instalar paquete
```

---

**¡El proyecto está listo para la Fase 4!** 🚀

Próximo paso: Crear la interfaz del menú de productos

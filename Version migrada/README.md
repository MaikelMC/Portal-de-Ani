# El Portal de Ani ☕

Aplicación web completa para gestión de cafetería con sistema de pedidos, reservaciones y pasarela de pago.

## 🚀 Stack Tecnológico

### Backend
- Django 6.0
- Django REST Framework
- JWT Authentication
- SQLite (desarrollo) / PostgreSQL (producción)

### Frontend
- React 19
- Vite
- React Router DOM
- Axios

## 📁 Estructura del Proyecto

```
Version migrada/
├── backend/
│   ├── portal_ani/          # Configuración principal
│   ├── users/               # App de usuarios y autenticación
│   ├── productos/           # App de productos y menú
│   ├── pedidos/             # App de pedidos a domicilio
│   ├── reservaciones/       # App de reservaciones
│   └── manage.py
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── services/
    │   └── App.jsx
    └── package.json
```

## 🔧 Configuración e Instalación

### Backend

1. Navegar a la carpeta backend:
```bash
cd "Version migrada/backend"
```

2. Las dependencias ya están instaladas en el entorno virtual

3. Aplicar migraciones (ya ejecutado):
```bash
python manage.py migrate
```

4. Iniciar el servidor:
```bash
python manage.py runserver
```

El servidor estará en: http://127.0.0.1:8000

### Frontend

1. Navegar a la carpeta frontend:
```bash
cd "Version migrada/frontend"
```

2. Las dependencias ya están instaladas

3. Iniciar el servidor de desarrollo:
```bash
npm run dev
```

El servidor estará en: http://localhost:5173

## 👤 Credenciales por Defecto

### Administrador
- Usuario: `admin`
- Contraseña: `admin123`
- Panel admin: http://127.0.0.1:8000/admin/

## 📊 Niveles de Usuario

1. **ADMIN (Administrador)**
   - Acceso completo a todas las funcionalidades
   - Gestión de usuarios, productos, pedidos, reservaciones
   - Acceso al panel de administración de Django

2. **DEPENDIENTE**
   - Gestión de menú y productos
   - Gestión de pedidos
   - Gestión de pagos
   - Gestión de reservaciones

3. **CLIENTE**
   - Visualización del menú
   - Realizar pedidos a domicilio
   - Realizar reservaciones
   - Ver historial de pedidos

## 🔌 API Endpoints

### Autenticación
- `POST /api/users/register/` - Registro de nuevo usuario
- `POST /api/users/login/` - Login con JWT
- `POST /api/users/token/refresh/` - Refrescar token
- `GET /api/users/profile/` - Obtener perfil (requiere auth)
- `PUT /api/users/profile/update/` - Actualizar perfil
- `POST /api/users/change-password/` - Cambiar contraseña

## 📋 Fases del Proyecto

- [x] **Fase 1**: Configuración inicial Backend Django + Frontend React ✅
- [ ] **Fase 2**: Sistema de autenticación y usuarios completo
- [ ] **Fase 3**: Modelos backend (Productos, Categorías, Stock)
- [ ] **Fase 4**: Frontend - Home atractivo y Menú de productos
- [ ] **Fase 5**: Sistema de pedidos a domicilio
- [ ] **Fase 6**: Sistema de reservaciones
- [ ] **Fase 7**: Integración de pasarela de pago
- [ ] **Fase 8**: Panel Admin y Dependiente
- [ ] **Fase 9**: Refinamiento y diseño final

## 🛠️ Comandos Útiles

### Backend
```bash
# Crear migraciones
python manage.py makemigrations

# Aplicar migraciones
python manage.py migrate

# Crear superusuario
python create_superuser.py

# Iniciar servidor
python manage.py runserver
```

### Frontend
```bash
# Iniciar desarrollo
npm run dev

# Build para producción
npm run build

# Preview build
npm run preview
```

## 📝 Notas de Desarrollo

- El backend usa SQLite para desarrollo (archivo `db.sqlite3`)
- CORS está configurado para permitir `localhost:5173`
- Los tokens JWT tienen validez de 5 horas
- Los archivos media se guardan en `backend/media/`

---
**Estado**: Fase 1 completada ✅

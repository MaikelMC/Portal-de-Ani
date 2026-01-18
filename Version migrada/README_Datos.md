# 📋 Guía de Datos de Prueba - Portal de Ani

## 📖 Descripción

Este documento explica cómo usar el script `seed_data` para crear datos de prueba automáticamente en una nueva instalación del proyecto **Portal de Ani**.

En lugar de insertar datos manualmente en la base de datos, este comando crea:
- ✅ Usuarios (Admin, Dependientes, Clientes)
- ✅ Categorías de productos
- ✅ Productos con precios y stock
- ✅ Mesas y disponibilidad del restaurante
- ✅ Reservaciones de ejemplo
- ✅ Pedidos de ejemplo

---

## 🚀 Requisitos Previos

1. **Base de datos configurada** - Ya debes haber ejecutado:
   ```bash
   python manage.py migrate
   ```

2. **Estar en el directorio del backend**:
   ```bash
   cd backend
   ```

---

## 🎯 Opción 1: Crear Datos Nuevos (Sin Borrar Existentes)

Si esta es la **primera vez** o quieres **agregar** datos sin perder los existentes:

```bash
python manage.py seed_data
```

**¿Qué hace?**
- Crea usuarios, categorías, productos, mesas, etc.
- **No borra** datos previos
- Si ya existen registros con el mismo nombre, los reutiliza

---

## 🔄 Opción 2: Limpiar y Recrear Todos los Datos

Si quieres **empezar desde cero** (borra TODOS los datos excepto superusuarios):

⚠️ **CUIDADO**: Esto elimina todos los pedidos, productos, usuarios (excepto admin), etc.

```bash
python manage.py seed_data --flush
```

**¿Qué hace?**
- Elimina TODOS los datos: pedidos, productos, usuarios no-admin, mesas, etc.
- Crea nuevos datos de prueba completamente nuevos
- Los superusuarios existentes se mantienen

---

## 📊 Datos Creados

### 👥 Usuarios

| Rol | Usuario | Contraseña | Email |
|-----|---------|-----------|-------|
| **ADMIN** | admin | admin123 | admin@portaldeani.local |
| **DEPENDIENTE** | dependiente1 | Iry!ZjdK9Ja& | dependiente1@portaldeani.com |
| **DEPENDIENTE** | dependiente2 | aC^BPmc^4f@x | dependiente2@portaldeani.com |
| **CLIENTE** | cliente1 | TJusf1AH@L28 | cliente1@email.com |
| **CLIENTE** | cliente2 | iPMO32MK$ita | cliente2@email.com |
| **CLIENTE** | cliente3 | #acKAs$i$t^X | cliente3@email.com |
| **CLIENTE** | cliente4 | N%5C1MLYnyk$ | cliente4@email.com |

### 🏷️ Categorías

- ☕ **Café** - Bebidas de café y variantes
- 🍰 **Postres** - Dulces y pasteles
- 🥤 **Bebidas** - Refrescos, jugos y otros
- 🍪 **Snacks** - Comidas ligeras

### 🍽️ Productos de Ejemplo

| Producto | Categoría | Precio | Oferta | Stock |
|----------|-----------|--------|--------|-------|
| Café Americano | Café | $1.50 | $1.25 | 50 |
| Café Cappuccino | Café | $2.50 | $2.00 | 30 |
| Café Latte | Café | $2.25 | — | 35 |
| Croissant | Postres | $1.20 | $0.99 | 20 |
| Brownies | Postres | $2.00 | $1.50 | 15 |
| Zumo Naranja | Bebidas | $1.00 | — | 40 |
| Té Verde | Bebidas | $1.00 | — | 100 |
| Sándwich Jamón | Snacks | $3.50 | $2.99 | 25 |
| Ensalada Fresca | Snacks | $4.00 | — | 18 |
| Galletas Integrales | Snacks | $0.75 | $0.50 | 50 |

### 🪑 Restaurante

- **Mesas**: 10 mesas numeradas (capacidad 2-8 personas)
- **Disponibilidad**: Abierto de 8:00 AM a 8:00 PM todos los días
- **Fecha Especial**: Evento de inauguración hoy

### 📅 Datos de Ejemplo

- **1 Reservación**: Para cliente1 (mañana a las 7:00 PM, para 4 personas)
- **1 Pedido**: Para cliente1 con 4 productos de ejemplo

---

## 🔍 Verificar los Datos

### Opción 1: Django Admin

1. Ve a `http://localhost:8000/admin/`
2. Inicia sesión con:
   - Usuario: `admin`
   - Contraseña: `admin123`
3. Explora las diferentes secciones:
   - Productos
   - Usuarios
   - Pedidos
   - Reservaciones

### Opción 2: API REST

Prueba en tu navegador o Postman:

```
GET http://localhost:8000/api/productos/
GET http://localhost:8000/api/usuarios/
GET http://localhost:8000/api/pedidos/
GET http://localhost:8000/api/reservaciones/
```

---

## 🛠️ Troubleshooting

### Error: "No module named 'django.management.commands'"

**Solución**: Asegúrate de estar en el directorio correcto:
```bash
cd "c:\Users\Maikel De Arma\Desktop\Ptojects\Portal de Ani\Version migrada\backend"
```

### Error: "Table does not exist"

**Solución**: Ejecuta las migraciones primero:
```bash
python manage.py migrate
```

### Error: "Connection refused"

**Solución**: La base de datos SQLite no está disponible. Verifica que `db.sqlite3` exista o ejecuta:
```bash
python manage.py migrate --run-syncdb
```

### ¿Quiero ver el SQL sin ejecutarlo?

**Solución**: Usa el flag `--dry-run` (si está soportado) o simplemente revisa el código del comando en:
```
backend/users/management/commands/seed_data.py
```

---

## 📝 Notas Importantes

✅ **Seguro**: No sobrescribe datos existentes (excepto con `--flush`)

✅ **Idempotente**: Puedes ejecutarlo múltiples veces sin problemas

✅ **Flexible**: El comando crea datos solo si no existen

⚠️ **Cuidado con `--flush`**: Elimina TODOS los datos no-admin (sin recuperación)

---

## 🔐 Cambiar Contraseñas

Después de crear los datos de prueba, se recomienda cambiar las contraseñas en producción:

```bash
python manage.py changepassword admin
python manage.py changepassword dependiente1
python manage.py changepassword cliente1
```

---

## 📚 Para Más Información

- Modelos: `backend/users/models.py`, `backend/productos/models.py`, etc.
- Comando: `backend/users/management/commands/seed_data.py`
- Django Docs: https://docs.djangoproject.com/en/6.0/howto/custom-management-commands/

---

**Creado para**: Portal de Ani  
**Última actualización**: 2026-01-18  
**Versión**: 1.0

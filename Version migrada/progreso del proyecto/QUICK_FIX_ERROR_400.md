# ⚡ Quick Fix - Error 400 Checkout

## 🚨 Problema
Cuando confirmas la orden en checkout, aparece error 400 (Bad Request)

## 🔧 Solución Rápida (3 pasos)

### Paso 1: Reinicia el Backend
```bash
# Ctrl+C si está corriendo
cd "C:\Users\Maikel De Arma\Desktop\Ptojects\Portal de Ani\Version migrada\backend"
python manage.py runserver
```

### Paso 2: Reinicia el Frontend
```bash
# Ctrl+C si está corriendo
cd "C:\Users\Maikel De Arma\Desktop\Ptojects\Portal de Ani\Version migrada\frontend"
npm run dev
```

### Paso 3: Prueba el Endpoint (diagnosticar el error real)
```bash
# En OTRA terminal, en la carpeta backend
cd backend
python manage.py shell < test_orden_simple.py
```

Este script te mostrará exactamente qué está fallando.

---

## 📱 Después de ejecutar el test, busca la respuesta

### Si ves: ✅ ÉXITO
- El endpoint funciona
- Revisa qué diferencia hay entre el test y lo que envías desde el frontend

### Si ves: ❌ ERROR DE VALIDACIÓN (400)
- Mira la sección "Errores específicos:"
- El error te dirá exactamente qué campo está mal

### Errores Comunes:

**"Item 1: Producto con ID X no existe"**
→ Solución: Verifica que ese producto esista en la BD
```bash
python manage.py shell
>>> from productos.models import Producto
>>> Producto.objects.all().values('id', 'nombre')
```

**"Item 1: Producto agotado"**
→ Solución: Marca el producto como en_stock=True
```bash
python manage.py shell
>>> from productos.models import Producto
>>> p = Producto.objects.get(id=1)
>>> p.en_stock = True
>>> p.save()
```

**"Campos faltantes"**
→ Solución: Verifica que ProductCard.jsx envíe todos estos campos:
```javascript
{
  producto_id: number,      // ✅ ID del producto
  nombre_producto: string,  // ✅ Nombre
  cantidad: number,         // ✅ Cantidad
  precio_unitario: number   // ✅ Precio
}
```

---

## 🕵️ Ver Logs Detallados

### En el Navegador (F12):
```
Console → Busca mensajes que empiezan con:
📤 Enviando datos al servidor:
❌ Error completo:
Error status:
Error data:
```

### En el Backend:
```
Terminal → Busca mensajes entre:
==================================================
🔵 POST /pedidos/ordenes/
...
❌ Error de validación: o ✅ Orden creada:
==================================================
```

---

## ✅ Cuándo Está Listo

Si ves en el navegador:
- Notificación verde: "✓ ¡Orden confirmada exitosamente!"
- Redirección a página con "¡Tu Orden Ha Sido Confirmada!"

Entonces está funcionando 🎉

---

## 📞 Si Necesitas Ayuda Detallada

Comparte la salida de:
1. `python manage.py shell < test_orden_simple.py`
2. Los logs de la console del navegador (F12)
3. Los logs de la terminal del backend

Y podré darte la solución exacta.

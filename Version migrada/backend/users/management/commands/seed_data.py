from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone
from django.contrib.auth import get_user_model
from datetime import date, time, datetime, timedelta
from decimal import Decimal
import random

from productos.models import Categoria, Producto
from reservaciones.models import Mesa, DisponibilidadRestaurante, FechaEspecial, Reservacion
from pedidos.models import Order, OrderItem, DeliveryTracking


class Command(BaseCommand):
    help = 'Crea datos de prueba: usuarios, categorias, productos, mesas, reservaciones y pedidos'

    def add_arguments(self, parser):
        parser.add_argument(
            '--flush',
            action='store_true',
            help='Eliminar datos previos antes de crear (CUIDADO: borra todo excepto superusuarios)'
        )

    @transaction.atomic
    def handle(self, *args, **options):
        User = get_user_model()

        if options.get('flush'):
            self.stdout.write(self.style.WARNING('⚠️  Eliminando datos existentes (excepto superusuarios)...'))
            OrderItem.objects.all().delete()
            Order.objects.all().delete()
            Reservacion.objects.all().delete()
            Producto.objects.all().delete()
            Categoria.objects.all().delete()
            Mesa.objects.all().delete()
            DisponibilidadRestaurante.objects.all().delete()
            FechaEspecial.objects.all().delete()
            User.objects.exclude(is_superuser=True).delete()

        self.stdout.write(self.style.SUCCESS('✅ Creando usuarios de prueba...'))
        
        # Administrador
        admin, admin_created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@portaldeani.local',
                'role': 'ADMIN',
                'is_staff': True,
                'is_superuser': True,
                'first_name': 'Admin',
                'last_name': 'Sistema'
            }
        )
        if admin_created:
            admin.set_password('admin123')
            admin.save()
            self.stdout.write(f'  → Admin creado: admin / admin123')
        else:
            self.stdout.write(f'  → Admin ya existe')

        # Dependientes
        dependientes = [
            ('dependiente1', 'dependiente1@portaldeani.com', 'Iry!ZjdK9Ja&', 'Roberto', 'Morales'),
            ('dependiente2', 'dependiente2@portaldeani.com', 'aC^BPmc^4f@x', 'Patricia', 'González'),
        ]
        for username, email, pwd, first, last in dependientes:
            u, created = User.objects.get_or_create(
                username=username,
                defaults={
                    'email': email,
                    'role': 'DEPENDIENTE',
                    'is_staff': True,
                    'first_name': first,
                    'last_name': last
                }
            )
            if created:
                u.set_password(pwd)
                u.save()
                self.stdout.write(f'  → {username} creado: {username} / {pwd}')
            else:
                self.stdout.write(f'  → {username} ya existe')

        # Clientes
        clientes = [
            ('cliente1', 'cliente1@email.com', 'TJusf1AH@L28', 'Juan', 'Pérez'),
            ('cliente2', 'cliente2@email.com', 'iPMO32MK$ita', 'María', 'López'),
            ('cliente3', 'cliente3@email.com', '#acKAs$i$t^X', 'Carlos', 'Rodríguez'),
            ('cliente4', 'cliente4@email.com', 'N%5C1MLYnyk$', 'Ana', 'Fernández'),
        ]
        for username, email, pwd, first, last in clientes:
            u, created = User.objects.get_or_create(
                username=username,
                defaults={
                    'email': email,
                    'role': 'CLIENTE',
                    'first_name': first,
                    'last_name': last,
                    'direccion': f'Calle {first} {random.randint(1, 999)}'
                }
            )
            if created:
                u.set_password(pwd)
                u.save()
                self.stdout.write(f'  → {username} creado: {username} / {pwd}')
            else:
                self.stdout.write(f'  → {username} ya existe')

        self.stdout.write(self.style.SUCCESS('✅ Creando categorías y productos...'))
        
        categorias_data = [
            ('Café', 'Bebidas de café y variantes'),
            ('Postres', 'Dulces y pasteles'),
            ('Bebidas', 'Refrescos, jugos y otros'),
            ('Snacks', 'Comidas ligeras'),
        ]
        cat_objs = []
        for i, (nombre, desc) in enumerate(categorias_data, start=1):
            c, created = Categoria.objects.get_or_create(
                nombre=nombre,
                defaults={
                    'descripcion': desc,
                    'orden': i,
                    'activa': True
                }
            )
            cat_objs.append(c)
            if created:
                self.stdout.write(f'  → Categoría creada: {nombre}')
            else:
                self.stdout.write(f'  → Categoría existente: {nombre}')

        # Productos de ejemplo
        sample_products = [
            ('Café Americano', 'Café negro tradicional, sin leche', Decimal('1.50'), Decimal('1.25'), 'UNICO', 50, 'Café'),
            ('Café Cappuccino', 'Espresso con espuma de leche', Decimal('2.50'), Decimal('2.00'), 'MEDIANO', 30, 'Café'),
            ('Café Latte', 'Espresso con leche vaporizada', Decimal('2.25'), None, 'GRANDE', 35, 'Café'),
            ('Croissant', 'Masa hojaldrada mantequillada', Decimal('1.20'), Decimal('0.99'), 'UNICO', 20, 'Postres'),
            ('Brownies', 'Brownie de chocolate', Decimal('2.00'), Decimal('1.50'), 'UNICO', 15, 'Postres'),
            ('Zumo de Naranja', 'Jugo natural de naranja', Decimal('1.00'), None, 'UNICO', 40, 'Bebidas'),
            ('Té Verde', 'Infusión de té verde', Decimal('1.00'), None, 'UNICO', 100, 'Bebidas'),
            ('Sándwich de Jamón', 'Pan integral con jamón y queso', Decimal('3.50'), Decimal('2.99'), 'UNICO', 25, 'Snacks'),
            ('Ensalada Fresca', 'Mix de verduras frescas', Decimal('4.00'), None, 'UNICO', 18, 'Snacks'),
            ('Galletas Integrales', 'Paquete de galletas integrales', Decimal('0.75'), Decimal('0.50'), 'UNICO', 50, 'Snacks'),
        ]

        for nombre, desc, precio, precio_oferta, tam, stock, cat_nombre in sample_products:
            cat = next((c for c in cat_objs if c.nombre == cat_nombre), cat_objs[0])
            p, created = Producto.objects.get_or_create(
                nombre=nombre,
                defaults={
                    'descripcion': desc,
                    'categoria': cat,
                    'precio': precio,
                    'precio_oferta': precio_oferta,
                    'tamaño': tam,
                    'stock': stock,
                    'stock_minimo': 5,
                    'sin_limite_stock': False,
                    'disponible': True,
                    'ingredientes': 'Ingredientes variados',
                    'alergenos': 'Puede contener trazas de frutos secos',
                    'tiempo_preparacion': 5,
                }
            )
            if created:
                self.stdout.write(f'  → Producto creado: {nombre}')
            else:
                self.stdout.write(f'  → Producto existente: {nombre}')

        self.stdout.write(self.style.SUCCESS('✅ Creando mesas y disponibilidad...'))
        
        # Mesas
        for num in range(1, 11):
            m, created = Mesa.objects.get_or_create(
                numero_mesa=num,
                defaults={
                    'capacidad': random.choice([2, 4, 6, 8]),
                    'ubicacion': random.choice(['Ventana', 'Rincón', 'Centro', 'Terraza'])
                }
            )
            if created:
                self.stdout.write(f'  → Mesa {num} creada')

        # Disponibilidad: 7 días
        dias_semana = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
        for dia in range(7):
            d, created = DisponibilidadRestaurante.objects.get_or_create(
                dia_semana=dia,
                defaults={
                    'hora_apertura': time(8, 0),
                    'hora_cierre': time(20, 0),
                    'abierto': True
                }
            )
            if created:
                self.stdout.write(f'  → Disponibilidad {dias_semana[dia]} creada')

        # Fechas especiales
        FechaEspecial.objects.get_or_create(
            fecha=date.today(),
            defaults={
                'tipo': 'EVENTO',
                'descripcion': 'Inauguración del sistema de reservas',
                'hora_apertura': time(10, 0),
                'hora_cierre': time(22, 0)
            }
        )

        self.stdout.write(self.style.SUCCESS('✅ Creando reservaciones y pedidos de ejemplo...'))
        
        # Tomar un cliente para reservar y pedir
        cliente = User.objects.filter(role='CLIENTE').first()
        if cliente:
            # Reservación
            reserv_date = date.today() + timedelta(days=1)
            reserv_time = time(19, 0)
            r, created = Reservacion.objects.get_or_create(
                usuario=cliente,
                fecha_reservacion=reserv_date,
                hora_reservacion=reserv_time,
                defaults={
                    'nombre_cliente': cliente.get_full_name() or cliente.username,
                    'email_cliente': cliente.email or 'cliente@example.com',
                    'telefono_cliente': '99999999',
                    'cantidad_personas': 4,
                    'numero_mesa': 3,
                    'estado': 'CONFIRMADA',
                    'notas': 'Reservación de prueba'
                }
            )
            if created:
                self.stdout.write(f'  → Reservación creada para {cliente.username}')

            # Pedido
            productos = list(Producto.objects.all()[:4])
            if productos:
                total = Decimal('0.00')
                order = Order.objects.create(
                    usuario=cliente,
                    direccion=cliente.direccion or 'Calle Falsa 123',
                    barrio='Centro',
                    ciudad='Santiago',
                    telefono_entrega='99999999',
                    nombre_cliente=cliente.get_full_name() or cliente.username,
                    email_cliente=cliente.email or 'cliente@example.com',
                    descuento=Decimal('0.00'),
                    total=Decimal('0.00'),
                    metodo_pago='EFECTIVO',
                    pagado=False,
                    notas='Pedido de prueba del sistema',
                    estado='ENVIADO'
                )

                for prod in productos:
                    cantidad = random.randint(1, 2)
                    precio = prod.precio_final or prod.precio
                    OrderItem.objects.create(
                        order=order,
                        producto=prod,
                        nombre_producto=prod.nombre,
                        precio_unitario=precio,
                        cantidad=cantidad
                    )
                    total += precio * Decimal(cantidad)

                order.total = total
                order.save()

                DeliveryTracking.objects.create(order=order, en_ruta=False)
                self.stdout.write(f'  → Pedido creado para {cliente.username}')

        self.stdout.write(self.style.SUCCESS('\n' + '='*60))
        self.stdout.write(self.style.SUCCESS('✅ DATOS DE PRUEBA CREADOS CORRECTAMENTE'))
        self.stdout.write(self.style.SUCCESS('='*60))
        self.stdout.write(self.style.WARNING('\n📋 CREDENCIALES DE PRUEBA:\n'))
        self.stdout.write('👤 ADMIN:')
        self.stdout.write('  Usuario: admin')
        self.stdout.write('  Contraseña: admin123\n')
        self.stdout.write('👤 DEPENDIENTES:')
        self.stdout.write('  Usuario: dependiente1 | Contraseña: Iry!ZjdK9Ja&')
        self.stdout.write('  Usuario: dependiente2 | Contraseña: aC^BPmc^4f@x\n')
        self.stdout.write('👤 CLIENTES:')
        self.stdout.write('  Usuario: cliente1 | Contraseña: TJusf1AH@L28')
        self.stdout.write('  Usuario: cliente2 | Contraseña: iPMO32MK$ita')
        self.stdout.write('  Usuario: cliente3 | Contraseña: #acKAs$i$t^X')
        self.stdout.write('  Usuario: cliente4 | Contraseña: N%5C1MLYnyk$\n')

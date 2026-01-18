"""
Script para cargar datos de prueba de productos y categorías
Ejecutar con: python load_test_data.py
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'portal_ani.settings')
django.setup()

from productos.models import Categoria, Producto
from decimal import Decimal


def crear_categorias():
    """Crea las categorías de prueba"""
    categorias = [
        {
            'nombre': 'Café',
            'descripcion': 'Diferentes variedades de café de alta calidad',
            'orden': 1
        },
        {
            'nombre': 'Postres',
            'descripcion': 'Deliciosos postres artesanales',
            'orden': 2
        },
        {
            'nombre': 'Bebidas',
            'descripcion': 'Bebidas frías y calientes',
            'orden': 3
        },
        {
            'nombre': 'Snacks',
            'descripcion': 'Opciones rápidas y sabrosas',
            'orden': 4
        },
        {
            'nombre': 'Desayunos',
            'descripcion': 'Opciones completas para comenzar el día',
            'orden': 5
        }
    ]
    
    categorias_creadas = {}
    for cat_data in categorias:
        cat, created = Categoria.objects.get_or_create(
            nombre=cat_data['nombre'],
            defaults={
                'descripcion': cat_data['descripcion'],
                'orden': cat_data['orden'],
                'activa': True
            }
        )
        categorias_creadas[cat_data['nombre']] = cat
        if created:
            print(f"✅ Categoría creada: {cat.nombre}")
        else:
            print(f"ℹ️  Categoría ya existe: {cat.nombre}")
    
    return categorias_creadas


def crear_productos(categorias):
    """Crea los productos de prueba"""
    productos = [
        {
            'categoria': 'Café',
            'nombre': 'Café Espresso',
            'descripcion': 'Un clásico italiano. Café concentrado y aromático',
            'precio': Decimal('2.50'),
            'precio_oferta': None,
            'tamaño': 'UNICO',
            'stock': 100,
            'sin_limite_stock': True,
            'destacado': True,
            'nuevo': False,
            'ingredientes': 'Granos de café 100% arábica',
            'tiempo_preparacion': 3
        },
        {
            'categoria': 'Café',
            'nombre': 'Café con Leche',
            'descripcion': 'Combinación perfecta de café espresso con leche caliente',
            'precio': Decimal('3.50'),
            'precio_oferta': Decimal('3.00'),
            'tamaño': 'MEDIANO',
            'stock': 80,
            'sin_limite_stock': False,
            'destacado': True,
            'nuevo': False,
            'ingredientes': 'Café espresso, leche descremada',
            'tiempo_preparacion': 5
        },
        {
            'categoria': 'Café',
            'nombre': 'Cappuccino',
            'descripcion': 'Espresso cubierto con espuma de leche sedosa',
            'precio': Decimal('4.00'),
            'precio_oferta': None,
            'tamaño': 'MEDIANO',
            'stock': 60,
            'sin_limite_stock': False,
            'destacado': False,
            'nuevo': True,
            'ingredientes': 'Espresso, leche, cacao en polvo',
            'tiempo_preparacion': 5
        },
        {
            'categoria': 'Postres',
            'nombre': 'Croissant de Chocolate',
            'descripcion': 'Croissant crujiente relleno de chocolate belga',
            'precio': Decimal('3.75'),
            'precio_oferta': Decimal('3.25'),
            'tamaño': 'UNICO',
            'stock': 40,
            'sin_limite_stock': False,
            'destacado': True,
            'nuevo': False,
            'ingredientes': 'Harina, mantequilla, chocolate belga',
            'alergenos': 'Contiene gluten, lácteos',
            'calorias': 350,
            'tiempo_preparacion': 2
        },
        {
            'categoria': 'Postres',
            'nombre': 'Brownie Artesanal',
            'descripcion': 'Brownie casero denso y delicioso con nueces',
            'precio': Decimal('4.50'),
            'precio_oferta': None,
            'tamaño': 'UNICO',
            'stock': 30,
            'sin_limite_stock': False,
            'destacado': False,
            'nuevo': True,
            'ingredientes': 'Chocolate oscuro, mantequilla, huevos, nueces',
            'alergenos': 'Contiene frutos secos, gluten',
            'calorias': 420,
            'tiempo_preparacion': 3
        },
        {
            'categoria': 'Bebidas',
            'nombre': 'Jugo Natural de Naranja',
            'descripcion': 'Jugo fresco recién exprimido de naranjas',
            'precio': Decimal('3.00'),
            'precio_oferta': None,
            'tamaño': 'MEDIANO',
            'stock': 100,
            'sin_limite_stock': True,
            'destacado': False,
            'nuevo': False,
            'ingredientes': 'Naranjas frescas 100%',
            'alergenos': 'Libre de alérgenos',
            'calorias': 110,
            'tiempo_preparacion': 3
        },
        {
            'categoria': 'Snacks',
            'nombre': 'Sándwich de Jamón y Queso',
            'descripcion': 'Sándwich fresco con jamón de calidad y queso fundido',
            'precio': Decimal('5.50'),
            'precio_oferta': Decimal('4.99'),
            'tamaño': 'GRANDE',
            'stock': 50,
            'sin_limite_stock': False,
            'destacado': False,
            'nuevo': False,
            'ingredientes': 'Pan integral, jamón, queso suizo, tomate, lechuga',
            'alergenos': 'Contiene gluten, lácteos',
            'calorias': 380,
            'tiempo_preparacion': 5
        },
        {
            'categoria': 'Desayunos',
            'nombre': 'Desayuno Ejecutivo',
            'descripcion': 'Plato completo: café, croissant, yogurt y frutas',
            'precio': Decimal('8.99'),
            'precio_oferta': None,
            'tamaño': 'GRANDE',
            'stock': 25,
            'sin_limite_stock': False,
            'destacado': True,
            'nuevo': False,
            'ingredientes': 'Café, croissant, yogurt griego, frutas frescas',
            'alergenos': 'Contiene gluten, lácteos',
            'calorias': 520,
            'tiempo_preparacion': 8
        },
        {
            'categoria': 'Bebidas',
            'nombre': 'Frappé de Vainilla',
            'descripcion': 'Bebida fría cremosa con sabor a vainilla',
            'precio': Decimal('4.50'),
            'precio_oferta': None,
            'tamaño': 'MEDIANO',
            'stock': 80,
            'sin_limite_stock': False,
            'destacado': True,
            'nuevo': True,
            'ingredientes': 'Leche, hielo, esencia de vainilla, crema batida',
            'alergenos': 'Contiene lácteos',
            'calorias': 280,
            'tiempo_preparacion': 4
        },
        {
            'categoria': 'Postres',
            'nombre': 'Tiramisú',
            'descripcion': 'Postre italiano tradicional con sabor a café',
            'precio': Decimal('5.99'),
            'precio_oferta': Decimal('5.49'),
            'tamaño': 'UNICO',
            'stock': 20,
            'sin_limite_stock': False,
            'destacado': False,
            'nuevo': False,
            'ingredientes': 'Mascarpone, huevos, café, cacao',
            'alergenos': 'Contiene huevos, lácteos',
            'calorias': 450,
            'tiempo_preparacion': 2
        }
    ]
    
    for prod_data in productos:
        categoria = categorias[prod_data.pop('categoria')]
        
        prod, created = Producto.objects.get_or_create(
            nombre=prod_data['nombre'],
            defaults={
                'categoria': categoria,
                **prod_data
            }
        )
        
        if created:
            print(f"✅ Producto creado: {prod.nombre}")
        else:
            print(f"ℹ️  Producto ya existe: {prod.nombre}")


def main():
    print("\n" + "="*60)
    print("CARGANDO DATOS DE PRUEBA - EL PORTAL DE ANI")
    print("="*60 + "\n")
    
    print("📁 Creando categorías...")
    categorias = crear_categorias()
    
    print("\n📦 Creando productos...")
    crear_productos(categorias)
    
    print("\n" + "="*60)
    print("✅ ¡Datos de prueba cargados exitosamente!")
    print("="*60 + "\n")


if __name__ == '__main__':
    main()

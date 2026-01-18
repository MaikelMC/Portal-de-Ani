from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import time
from reservaciones.models import DisponibilidadRestaurante, Mesa


class Command(BaseCommand):
    help = 'Inicializar datos de disponibilidad y mesas del restaurante'

    def handle(self, *args, **kwargs):
        # Crear horarios por defecto para cada día de la semana
        horarios_defecto = {
            0: {'hora_apertura': '11:00', 'hora_cierre': '22:00', 'abierto': True},      # Lunes
            1: {'hora_apertura': '11:00', 'hora_cierre': '22:00', 'abierto': True},      # Martes
            2: {'hora_apertura': '11:00', 'hora_cierre': '22:00', 'abierto': True},      # Miércoles
            3: {'hora_apertura': '11:00', 'hora_cierre': '22:00', 'abierto': True},      # Jueves
            4: {'hora_apertura': '11:00', 'hora_cierre': '23:00', 'abierto': True},      # Viernes (cierra más tarde)
            5: {'hora_apertura': '12:00', 'hora_cierre': '23:00', 'abierto': True},      # Sábado (abre más tarde, cierra más tarde)
            6: {'hora_apertura': '12:00', 'hora_cierre': '22:00', 'abierto': True},      # Domingo
        }

        # Crear disponibilidades
        for dia, config in horarios_defecto.items():
            obj, created = DisponibilidadRestaurante.objects.get_or_create(
                dia_semana=dia,
                defaults={
                    'hora_apertura': time.fromisoformat(config['hora_apertura']),
                    'hora_cierre': time.fromisoformat(config['hora_cierre']),
                    'abierto': config['abierto']
                }
            )
            if created:
                dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
                self.stdout.write(self.style.SUCCESS(f'✓ Creada disponibilidad para {dias[dia]}'))

        # Crear mesas (10 mesas con diferentes capacidades)
        mesas_config = [
            {'numero': 1, 'capacidad': 2, 'ubicacion': 'Ventana'},
            {'numero': 2, 'capacidad': 2, 'ubicacion': 'Ventana'},
            {'numero': 3, 'capacidad': 4, 'ubicacion': 'Centro'},
            {'numero': 4, 'capacidad': 4, 'ubicacion': 'Centro'},
            {'numero': 5, 'capacidad': 4, 'ubicacion': 'Centro'},
            {'numero': 6, 'capacidad': 6, 'ubicacion': 'Fondo'},
            {'numero': 7, 'capacidad': 6, 'ubicacion': 'Fondo'},
            {'numero': 8, 'capacidad': 8, 'ubicacion': 'Fondo'},
            {'numero': 9, 'capacidad': 2, 'ubicacion': 'Barra'},
            {'numero': 10, 'capacidad': 4, 'ubicacion': 'Terraza'},
        ]

        for config in mesas_config:
            obj, created = Mesa.objects.get_or_create(
                numero_mesa=config['numero'],
                defaults={
                    'capacidad': config['capacidad'],
                    'ubicacion': config['ubicacion'],
                    'disponible': True
                }
            )
            if created:
                self.stdout.write(self.style.SUCCESS(f'✓ Creada Mesa {config["numero"]} ({config["capacidad"]} personas)'))

        self.stdout.write(self.style.SUCCESS('\n✓ ¡Datos iniciales creados exitosamente!'))

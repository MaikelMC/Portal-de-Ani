from rest_framework import serializers
from .models import Reservacion, Mesa, DisponibilidadRestaurante, FechaEspecial
from datetime import datetime, date, timedelta


class ReservacionSerializer(serializers.ModelSerializer):
    """Serializer para reservaciones (lectura)"""
    
    estado_display = serializers.CharField(source='get_estado_display', read_only=True)
    usuario_nombre = serializers.CharField(source='usuario.get_full_name', read_only=True)
    es_hoy = serializers.ReadOnlyField()
    es_proxima = serializers.ReadOnlyField()
    paso_la_hora = serializers.ReadOnlyField()
    
    class Meta:
        model = Reservacion
        fields = [
            'id',
            'id_reservacion',
            'usuario',
            'usuario_nombre',
            'estado',
            'estado_display',
            'nombre_cliente',
            'email_cliente',
            'telefono_cliente',
            'fecha_reservacion',
            'hora_reservacion',
            'cantidad_personas',
            'numero_mesa',
            'notas',
            'es_hoy',
            'es_proxima',
            'paso_la_hora',
            'fecha_creacion',
            'fecha_actualizacion'
        ]
        read_only_fields = [
            'id',
            'id_reservacion',
            'usuario',
            'usuario_nombre',
            'estado_display',
            'es_hoy',
            'es_proxima',
            'paso_la_hora',
            'fecha_creacion',
            'fecha_actualizacion'
        ]


class ReservacionCreateSerializer(serializers.ModelSerializer):
    """Serializer para crear reservaciones"""
    
    class Meta:
        model = Reservacion
        fields = [
            'nombre_cliente',
            'email_cliente',
            'telefono_cliente',
            'fecha_reservacion',
            'hora_reservacion',
            'cantidad_personas',
            'notas'
        ]
    
    def validate_fecha_reservacion(self, value):
        """Validar que la fecha sea futura"""
        hoy = date.today()
        if value < hoy:
            raise serializers.ValidationError("La fecha debe ser en el futuro")
        
        # No permitir reservaciones con más de 30 días de anticipación
        max_date = hoy + timedelta(days=30)
        if value > max_date:
            raise serializers.ValidationError("Solo puedes reservar con hasta 30 días de anticipación")
        
        return value
    
    def validate(self, data):
        """Validaciones adicionales"""
        fecha = data.get('fecha_reservacion')
        hora = data.get('hora_reservacion')
        cantidad = data.get('cantidad_personas')
        
        # Validar cantidad de personas
        if cantidad < 1 or cantidad > 10:
            raise serializers.ValidationError(
                {"cantidad_personas": "Debe ser entre 1 y 10 personas"}
            )
        
        # Validar hora
        if hora:
            # No permitir horas en el pasado para hoy
            if fecha == date.today():
                ahora = datetime.now().time()
                if hora <= ahora:
                    raise serializers.ValidationError(
                        {"hora_reservacion": "La hora debe ser en el futuro"}
                    )
        
        return data
    
    def validate_telefono_cliente(self, value):
        """Validar teléfono"""
        import re
        if not value or not re.fullmatch(r"\d{8}", value.strip()):
            raise serializers.ValidationError("Teléfono inválido. Debe contener exactamente 8 dígitos numéricos")
        return value
    
    def create(self, validated_data):
        """Crear reservación"""
        usuario = self.context['request'].user
        reservacion = Reservacion.objects.create(
            usuario=usuario,
            **validated_data
        )
        return reservacion


class ReservacionUpdateSerializer(serializers.ModelSerializer):
    """Serializer para actualizar reservaciones"""
    
    class Meta:
        model = Reservacion
        fields = [
            'nombre_cliente',
            'email_cliente',
            'telefono_cliente',
            'cantidad_personas',
            'notas'
        ]


class ReservacionCancelSerializer(serializers.Serializer):
    """Serializer para cancelar reservación"""
    
    razon = serializers.CharField(
        required=False,
        max_length=500,
        help_text="Razón de la cancelación"
    )


class MesaSerializer(serializers.ModelSerializer):
    """Serializer para mesas"""
    
    class Meta:
        model = Mesa
        fields = [
            'id',
            'numero_mesa',
            'capacidad',
            'ubicacion',
            'disponible'
        ]


class DisponibilidadSerializer(serializers.ModelSerializer):
    """Serializer para disponibilidad del restaurante"""
    
    dia_semana_display = serializers.CharField(source='get_dia_semana_display', read_only=True)
    
    class Meta:
        model = DisponibilidadRestaurante
        fields = [
            'id',
            'dia_semana',
            'dia_semana_display',
            'hora_apertura',
            'hora_cierre',
            'abierto'
        ]


class FechaEspecialSerializer(serializers.ModelSerializer):
    """Serializer para fechas especiales"""
    
    tipo_display = serializers.CharField(source='get_tipo_display', read_only=True)
    
    class Meta:
        model = FechaEspecial
        fields = [
            'id',
            'fecha',
            'tipo',
            'tipo_display',
            'descripcion',
            'hora_apertura',
            'hora_cierre'
        ]


class HorariosDisponiblesSerializer(serializers.Serializer):
    """Serializer para retornar horarios disponibles"""
    
    fecha = serializers.DateField()
    horarios = serializers.ListField(
        child=serializers.TimeField()
    )

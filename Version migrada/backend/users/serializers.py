from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import User
from .models import ActivityLog, SiteSettings


class UserSerializer(serializers.ModelSerializer):
    """Serializer para el modelo User"""
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 
                  'telefono', 'direccion', 'role', 'fecha_creacion']
        read_only_fields = ['id', 'fecha_creacion', 'role']

    def validate_telefono(self, value):
        """Validar teléfono: exactamente 8 dígitos numéricos (Cuba)"""
        if not value:
            return value
        import re
        if not re.fullmatch(r"\d{8}", value.strip()):
            raise serializers.ValidationError("Teléfono inválido. Debe contener exactamente 8 dígitos numéricos")
        return value


class AdminUserSerializer(serializers.ModelSerializer):
    """Serializer para que el admin pueda ver/editar roles"""
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'telefono', 'direccion', 'role', 'is_active']
        read_only_fields = ['id']

    def validate_telefono(self, value):
        if not value:
            return value
        import re
        if not re.fullmatch(r"\d{8}", value.strip()):
            raise serializers.ValidationError("Teléfono inválido. Debe contener exactamente 8 dígitos numéricos")
        return value


class ActivityLogSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = ActivityLog
        fields = ['id', 'user', 'action', 'ip_address', 'user_agent', 'metadata', 'timestamp']


class SiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = ['id', 'telefono', 'correo', 'direccion', 'updated_at']
        read_only_fields = ['updated_at']


class RegisterSerializer(serializers.ModelSerializer):
    """Serializer para registro de nuevos usuarios"""
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = User
        fields = ['username', 'password', 'password2', 'email', 'first_name', 
                  'last_name', 'telefono', 'direccion']

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Las contraseñas no coinciden."})
        # Validar teléfono si viene presente
        telefono = attrs.get('telefono')
        if telefono:
            import re
            if not re.fullmatch(r"\d{8}", telefono.strip()):
                raise serializers.ValidationError({"telefono": "Teléfono inválido. Debe contener exactamente 8 dígitos numéricos"})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2')
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            telefono=validated_data.get('telefono', ''),
            direccion=validated_data.get('direccion', ''),
            password=validated_data['password'],
            role='CLIENTE'  # Por defecto todos los registros son clientes
        )
        return user


class ChangePasswordSerializer(serializers.Serializer):
    """Serializer para cambio de contraseña"""
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True, validators=[validate_password])

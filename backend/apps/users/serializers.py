from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import User


class UserSerializer(serializers.ModelSerializer):
    """Serializer for user data."""
    
    class Meta:
        model = User
        fields = [
            'id', 'email', 'username', 'onboarding_completed',
            'preferred_llm_provider', 'preferred_model',
        ]
        read_only_fields = ['id']


class UserConfigSerializer(serializers.ModelSerializer):
    """Serializer for user configuration (sensitive fields)."""
    
    class Meta:
        model = User
        fields = [
            'github_token', 'telegram_bot_token', 'telegram_allowed_users',
            'moonshot_api_key', 'opencode_api_key',
            'preferred_llm_provider', 'preferred_model',
        ]


class RegisterSerializer(serializers.ModelSerializer):
    """Serializer for user registration."""
    
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True)
    
    class Meta:
        model = User
        fields = ['email', 'username', 'password', 'password_confirm']
    
    def validate(self, data):
        if data['password'] != data['password_confirm']:
            raise serializers.ValidationError({'password_confirm': 'Las contraseñas no coinciden'})
        return data
    
    def create(self, validated_data):
        validated_data.pop('password_confirm')
        user = User.objects.create_user(
            email=validated_data['email'],
            username=validated_data['username'],
            password=validated_data['password']
        )
        return user


class LoginSerializer(serializers.Serializer):
    """Serializer for user login."""
    
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    
    def validate(self, data):
        user = authenticate(
            request=self.context.get('request'),
            username=data['email'],
            password=data['password']
        )
        if not user:
            raise serializers.ValidationError('Email o contraseña incorrectos')
        if not user.is_active:
            raise serializers.ValidationError('Usuario desactivado')
        data['user'] = user
        return data


class OnboardingSerializer(serializers.ModelSerializer):
    """Serializer for onboarding configuration."""
    
    class Meta:
        model = User
        fields = [
            'github_token', 'telegram_bot_token', 'telegram_allowed_users',
            'moonshot_api_key', 'opencode_api_key',
            'preferred_llm_provider', 'preferred_model',
        ]
    
    def update(self, instance, validated_data):
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.onboarding_completed = True
        instance.save()
        return instance

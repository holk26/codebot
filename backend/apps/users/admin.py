from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ['email', 'username', 'onboarding_completed', 'is_staff', 'date_joined']
    list_filter = ['onboarding_completed', 'is_staff', 'is_superuser']
    search_fields = ['email', 'username']
    ordering = ['-date_joined']
    
    fieldsets = UserAdmin.fieldsets + (
        ('Onboarding', {'fields': ('onboarding_completed',)}),
        ('Configuration', {
            'fields': (
                'github_token', 'telegram_bot_token', 'telegram_allowed_users',
                'moonshot_api_key', 'opencode_api_key',
                'preferred_llm_provider', 'preferred_model',
            ),
            'classes': ('collapse',)
        }),
    )

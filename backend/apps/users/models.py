from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Custom user model with onboarding status."""
    
    email = models.EmailField(unique=True)
    onboarding_completed = models.BooleanField(default=False)
    
    # Configuration fields (filled during onboarding)
    github_token = models.CharField(max_length=255, blank=True, default='')
    telegram_bot_token = models.CharField(max_length=255, blank=True, default='')
    telegram_allowed_users = models.TextField(blank=True, default='')
    moonshot_api_key = models.CharField(max_length=255, blank=True, default='')
    opencode_api_key = models.CharField(max_length=255, blank=True, default='')
    
    # Preferences
    preferred_llm_provider = models.CharField(
        max_length=50,
        default='moonshot',
        choices=[
            ('moonshot', 'Moonshot'),
            ('openrouter', 'OpenRouter'),
            ('openai', 'OpenAI'),
            ('anthropic', 'Anthropic'),
        ]
    )
    preferred_model = models.CharField(max_length=100, default='kimi-k2.6')
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']
    
    def __str__(self):
        return self.email

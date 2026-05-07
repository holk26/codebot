from django.urls import path
from . import views

urlpatterns = [
    path('auth/register/', views.register, name='register'),
    path('auth/login/', views.user_login, name='login'),
    path('auth/logout/', views.user_logout, name='logout'),
    path('auth/me/', views.me, name='me'),
    path('auth/csrf/', views.csrf_token, name='csrf'),
    path('onboarding/', views.onboarding, name='onboarding'),
]

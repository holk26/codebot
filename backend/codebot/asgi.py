import os
from django.core.asgi import get_asgi_application
from channels.routing import ProtocolTypeRouter, URLRouter
from channels.auth import AuthMiddlewareStack

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'codebot.settings')

# Import after setting DJANGO_SETTINGS_MODULE
from apps.tasks.consumers import TaskConsumer
from django.urls import path

application = ProtocolTypeRouter({
    'http': get_asgi_application(),
    'websocket': AuthMiddlewareStack(
        URLRouter([
            path('ws/tasks/<uuid:task_id>/', TaskConsumer.as_asgi()),
        ])
    ),
})

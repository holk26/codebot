import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from .models import Task


class TaskConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.task_id = self.scope['url_route']['kwargs']['task_id']
        self.room_group_name = f'task_{self.task_id}'

        # Join room group
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        await self.accept()
        
        # Send initial status
        task = await self.get_task()
        if task:
            await self.send(text_data=json.dumps({
                'type': 'status',
                'status': task.status,
                'message': f'Task status: {task.status}'
            }))

    async def disconnect(self, close_code):
        # Leave room group
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )

    async def receive(self, text_data):
        # Handle messages from client (if needed)
        pass

    async def task_update(self, event):
        """Handle task updates from channel layer."""
        await self.send(text_data=json.dumps({
            'type': event.get('type', 'update'),
            'status': event.get('status'),
            'message': event.get('message', ''),
            'data': event.get('data', {})
        }))

    @database_sync_to_async
    def get_task(self):
        try:
            return Task.objects.get(id=self.task_id)
        except Task.DoesNotExist:
            return None

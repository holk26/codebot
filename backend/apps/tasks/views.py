from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Task, LogEntry
from .serializers import TaskSerializer, TaskCreateSerializer, LogEntrySerializer
from .tasks import analyze_task, execute_task


class TaskViewSet(viewsets.ModelViewSet):
    queryset = Task.objects.all()
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.action == 'create':
            return TaskCreateSerializer
        return TaskSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        task = serializer.save(status='pending')
        
        # Trigger Celery task for analysis
        analyze_task.delay(str(task.id))
        
        return Response(TaskSerializer(task).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        task = self.get_object()
        if task.status != 'plan_ready':
            return Response(
                {'error': f'Task is not pending approval (status: {task.status})'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        task.status = 'approved'
        task.approved_by = 'web'
        task.save()
        
        # Trigger Celery task for execution
        execute_task.delay(str(task.id))
        
        return Response(TaskSerializer(task).data)

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        task = self.get_object()
        feedback = request.data.get('feedback', '')
        task.status = 'failed'
        task.error_message = feedback or 'User rejected the plan'
        task.save()
        return Response(TaskSerializer(task).data)

    @action(detail=True, methods=['get'])
    def logs(self, request, pk=None):
        task = self.get_object()
        logs = task.logs.all()
        serializer = LogEntrySerializer(logs, many=True)
        return Response(serializer.data)

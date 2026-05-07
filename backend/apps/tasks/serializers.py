from rest_framework import serializers
from .models import Task, LogEntry
from apps.repos.serializers import RepositorySerializer


class LogEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = LogEntry
        fields = ['id', 'timestamp', 'level', 'message', 'tool_name', 'tool_input', 'tool_output']


class TaskSerializer(serializers.ModelSerializer):
    repository = RepositorySerializer(read_only=True)
    repository_id = serializers.UUIDField(write_only=True, required=False)
    logs = LogEntrySerializer(many=True, read_only=True)

    class Meta:
        model = Task
        fields = [
            'id', 'repository', 'repository_id', 'prompt', 'status',
            'plan', 'branch', 'pr_url', 'error_message',
            'created_at', 'updated_at', 'approved_by', 'logs'
        ]
        read_only_fields = ['id', 'status', 'plan', 'branch', 'pr_url', 'error_message', 'created_at', 'updated_at', 'approved_by']


class TaskCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = ['repository', 'prompt']

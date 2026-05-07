import uuid
from django.db import models
from apps.repos.models import Repository


class Task(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pendiente'),
        ('analyzing', 'Analizando'),
        ('plan_ready', 'Plan Listo'),
        ('approved', 'Aprobado'),
        ('executing', 'Ejecutando'),
        ('testing', 'Testeando'),
        ('completed', 'Completado'),
        ('failed', 'Fallido'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    repository = models.ForeignKey(Repository, on_delete=models.CASCADE, related_name='tasks')
    prompt = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    plan = models.JSONField(null=True, blank=True)
    branch = models.CharField(max_length=200, blank=True)
    pr_url = models.URLField(blank=True)
    error_message = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    approved_by = models.CharField(max_length=50, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Task {self.id} - {self.repository.full_name}"


class LogEntry(models.Model):
    LEVEL_CHOICES = [
        ('INFO', 'Info'),
        ('ERROR', 'Error'),
        ('THINKING', 'Thinking'),
        ('TOOL_CALL', 'Tool Call'),
        ('TOOL_RESULT', 'Tool Result'),
        ('STATUS', 'Status'),
    ]

    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='logs')
    timestamp = models.DateTimeField(auto_now_add=True)
    level = models.CharField(max_length=20, choices=LEVEL_CHOICES, default='INFO')
    message = models.TextField()
    tool_name = models.CharField(max_length=100, blank=True)
    tool_input = models.JSONField(null=True, blank=True)
    tool_output = models.TextField(blank=True)

    class Meta:
        ordering = ['timestamp']

    def __str__(self):
        return f"[{self.level}] {self.message[:50]}"

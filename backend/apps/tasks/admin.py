from django.contrib import admin
from .models import Task, LogEntry


class LogEntryInline(admin.TabularInline):
    model = LogEntry
    extra = 0
    readonly_fields = ['timestamp', 'level', 'message', 'tool_name']


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ['id', 'repository', 'status', 'created_at', 'updated_at']
    list_filter = ['status']
    search_fields = ['prompt', 'repository__full_name']
    readonly_fields = ['id', 'created_at', 'updated_at']
    inlines = [LogEntryInline]

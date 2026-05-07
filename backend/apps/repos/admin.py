from django.contrib import admin
from .models import Repository


@admin.register(Repository)
class RepositoryAdmin(admin.ModelAdmin):
    list_display = ['full_name', 'language', 'stars', 'private', 'updated_at']
    list_filter = ['language', 'private']
    search_fields = ['full_name', 'description']

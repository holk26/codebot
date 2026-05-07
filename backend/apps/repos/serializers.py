from rest_framework import serializers
from .models import Repository


class RepositorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Repository
        fields = [
            'id', 'github_id', 'owner', 'name', 'full_name',
            'description', 'clone_url', 'default_branch',
            'language', 'stars', 'private', 'created_at',
            'updated_at', 'last_synced'
        ]

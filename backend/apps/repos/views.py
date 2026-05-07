import os
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from github import Github
from .models import Repository
from .serializers import RepositorySerializer


class RepositoryViewSet(viewsets.ModelViewSet):
    queryset = Repository.objects.all()
    serializer_class = RepositorySerializer
    permission_classes = [IsAuthenticated]

    @action(detail=False, methods=['post'])
    def sync(self, request):
        """Sync repositories from GitHub API."""
        token = os.getenv('GITHUB_TOKEN')
        if not token:
            return Response({'error': 'GITHUB_TOKEN not configured'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        g = Github(token)
        user = g.get_user()
        repos = user.get_repos(sort='updated', direction='desc')

        synced = 0
        for repo in repos:
            obj, created = Repository.objects.update_or_create(
                github_id=repo.id,
                defaults={
                    'owner': repo.owner.login,
                    'name': repo.name,
                    'full_name': repo.full_name,
                    'description': repo.description or '',
                    'clone_url': repo.clone_url,
                    'default_branch': repo.default_branch,
                    'language': repo.language or '',
                    'stars': repo.stargazers_count,
                    'private': repo.private,
                }
            )
            synced += 1

        return Response({'synced': synced, 'total': Repository.objects.count()})

    @action(detail=False, methods=['get'])
    def my_repos(self, request):
        """Get current user's repositories from GitHub."""
        token = os.getenv('GITHUB_TOKEN')
        if not token:
            return Response({'error': 'GITHUB_TOKEN not configured'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        g = Github(token)
        user = g.get_user()
        repos = user.get_repos(sort='updated', direction='desc')

        data = []
        for repo in repos:
            data.append({
                'github_id': repo.id,
                'owner': repo.owner.login,
                'name': repo.name,
                'full_name': repo.full_name,
                'description': repo.description or '',
                'clone_url': repo.clone_url,
                'default_branch': repo.default_branch,
                'language': repo.language or '',
                'stars': repo.stargazers_count,
                'private': repo.private,
            })

        return Response(data)

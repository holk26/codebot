from django.db import models


class Repository(models.Model):
    github_id = models.BigIntegerField(unique=True)
    owner = models.CharField(max_length=100)
    name = models.CharField(max_length=100)
    full_name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    clone_url = models.URLField()
    default_branch = models.CharField(max_length=100, default='main')
    language = models.CharField(max_length=50, blank=True)
    stars = models.IntegerField(default=0)
    private = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    last_synced = models.DateTimeField(null=True, blank=True)
    local_path = models.CharField(max_length=500, blank=True)

    class Meta:
        ordering = ['-updated_at']
        unique_together = ['owner', 'name']

    def __str__(self):
        return self.full_name

from rest_framework.routers import DefaultRouter
from .views import RepositoryViewSet

router = DefaultRouter()
router.register(r'repos', RepositoryViewSet, basename='repo')

urlpatterns = router.urls

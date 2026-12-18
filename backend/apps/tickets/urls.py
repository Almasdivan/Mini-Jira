from rest_framework.routers import DefaultRouter

from .views import ActivityLogViewSet, CommentViewSet, TicketViewSet

router = DefaultRouter()
router.register(r'comments', CommentViewSet, basename='comment')
router.register(r'activities', ActivityLogViewSet, basename='activity')
router.register(r'', TicketViewSet, basename='ticket')

urlpatterns = router.urls
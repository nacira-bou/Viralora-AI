"""URLs for workspace management."""

from rest_framework_nested import routers

from .views import (
    BrandProfileViewSet,
    ContentProjectViewSet,
    WorkspaceViewSet,
    WorkspaceMembershipViewSet,
)

# Root router for workspaces
router = routers.SimpleRouter()
router.register(r"workspaces", WorkspaceViewSet, basename="workspace")
router.register(r"projects", ContentProjectViewSet, basename="project")

# Nested router for workspace-related resources
workspaces_router = routers.NestedSimpleRouter(router, "workspaces", lookup="workspace")
workspaces_router.register(r"memberships", WorkspaceMembershipViewSet, basename="workspace-membership")
workspaces_router.register(r"brands", BrandProfileViewSet, basename="brand")

urlpatterns = router.urls + workspaces_router.urls



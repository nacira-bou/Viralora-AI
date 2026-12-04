"""Views for workspace management."""

from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from django.utils.text import slugify
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import (
    BrandProfile,
    ContentProject,
    ProjectStatus,
    Workspace,
    WorkspaceMembership,
    RoleChoices,
)
from .permissions import (
    CanEditWorkspace,
    ContentProjectPermission,
    IsWorkspaceAdmin,
    IsWorkspaceMember,
)
from .serializers import (
    BrandProfileSerializer,
    ContentProjectSerializer,
    WorkspaceSerializer,
    WorkspaceMembershipSerializer,
)

User = get_user_model()


class WorkspaceMembershipViewSet(viewsets.ModelViewSet):
    """ViewSet for workspace membership management."""

    serializer_class = WorkspaceMembershipSerializer
    permission_classes = [IsAuthenticated, IsWorkspaceMember]

    def get_workspace(self):
        """Get the workspace from URL parameters."""
        workspace_pk = self.kwargs.get("workspace_pk")
        return get_object_or_404(Workspace, id=workspace_pk)

    def get_queryset(self):
        """Return memberships for the current workspace."""
        workspace_id = self.kwargs.get("workspace_pk")
        if not workspace_id:
            return WorkspaceMembership.objects.none()
        
        try:
            workspace = Workspace.objects.get(id=workspace_id)
            return WorkspaceMembership.objects.filter(workspace=workspace)
        except Workspace.DoesNotExist:
            # Return empty queryset instead of raising 404
            # DRF will handle the 404 appropriately
            return WorkspaceMembership.objects.none()

    def create(self, request, *args, **kwargs):
        """Add a user to the workspace (admin only)."""
        # Check if user is admin/owner of workspace
        workspace = self.get_workspace()
        try:
            user_membership = WorkspaceMembership.objects.get(
                workspace=workspace,
                user=request.user
            )
            if not user_membership.is_admin:
                return Response(
                    {"error": "Only admins can add members."},
                    status=status.HTTP_403_FORBIDDEN,
                )
        except WorkspaceMembership.DoesNotExist:
            return Response(
                {"error": "Not a member of this workspace."},
                status=status.HTTP_403_FORBIDDEN,
            )

        email = request.data.get("email")
        role = request.data.get("role", RoleChoices.VIEWER)

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response(
                {"error": "User not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        membership, created = WorkspaceMembership.objects.get_or_create(
            user=user,
            workspace=workspace,
            defaults={"role": role},
        )

        if not created:
            membership.role = role
            membership.save()

        return Response(
            WorkspaceMembershipSerializer(membership).data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )

    def update(self, request, *args, **kwargs):
        """Update membership (admin only, with owner protection)."""
        # Check if user is admin/owner of workspace
        workspace = self.get_workspace()
        try:
            user_membership = WorkspaceMembership.objects.get(
                workspace=workspace,
                user=request.user
            )
            if not user_membership.is_admin:
                return Response(
                    {"error": "Only admins can modify members."},
                    status=status.HTTP_403_FORBIDDEN,
                )
        except WorkspaceMembership.DoesNotExist:
            return Response(
                {"error": "Not a member of this workspace."},
                status=status.HTTP_403_FORBIDDEN,
            )

        # Get the membership being updated
        membership = self.get_object()

        # Prevent demoting the last owner
        if membership.role == RoleChoices.OWNER:
            new_role = request.data.get("role")
            if new_role and new_role != RoleChoices.OWNER:
                owner_count = WorkspaceMembership.objects.filter(
                    workspace=workspace,
                    role=RoleChoices.OWNER
                ).count()
                if owner_count == 1:
                    return Response(
                        {"error": "Cannot demote the last owner of the workspace."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )

        return super().update(request, *args, **kwargs)

    def partial_update(self, request, *args, **kwargs):
        """Partial update membership (admin only, with owner protection)."""
        return self.update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        """Remove a user from the workspace (admin only, with owner protection)."""
        # Check if user is admin/owner of workspace
        workspace = self.get_workspace()
        try:
            user_membership = WorkspaceMembership.objects.get(
                workspace=workspace,
                user=request.user
            )
            if not user_membership.is_admin:
                return Response(
                    {"error": "Only admins can remove members."},
                    status=status.HTTP_403_FORBIDDEN,
                )
        except WorkspaceMembership.DoesNotExist:
            return Response(
                {"error": "Not a member of this workspace."},
                status=status.HTTP_403_FORBIDDEN,
            )

        # Get the membership being deleted
        membership = self.get_object()

        # Prevent deleting the last owner
        if membership.role == RoleChoices.OWNER:
            owner_count = WorkspaceMembership.objects.filter(
                workspace=workspace,
                role=RoleChoices.OWNER
            ).count()
            if owner_count == 1:
                return Response(
                    {"error": "Cannot remove the last owner of the workspace."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        return super().destroy(request, *args, **kwargs)


class WorkspaceViewSet(viewsets.ModelViewSet):
    """ViewSet for workspace management."""

    serializer_class = WorkspaceSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        """Return workspaces the user is a member of."""
        qs = Workspace.objects.filter(
            memberships__user=self.request.user
        ).distinct()
        return qs

    def get_permissions(self):
        permissions = super().get_permissions()
        if self.action in {"update", "partial_update"}:
            permissions.append(IsWorkspaceAdmin())
        return permissions

    def partial_update(self, request, *args, **kwargs):
        workspace = self.get_object()
        if not WorkspaceMembership.objects.filter(
            workspace=workspace,
            user=request.user,
            role__in=[RoleChoices.OWNER, RoleChoices.ADMIN],
        ).exists():
            return Response(
                {"detail": "Only workspace owners and admins can edit the workspace."},
                status=status.HTTP_403_FORBIDDEN,
            )
        return super().partial_update(request, *args, **kwargs)

    def update(self, request, *args, **kwargs):
        workspace = self.get_object()
        if not WorkspaceMembership.objects.filter(
            workspace=workspace,
            user=request.user,
            role__in=[RoleChoices.OWNER, RoleChoices.ADMIN],
        ).exists():
            return Response(
                {"detail": "Only workspace owners and admins can edit the workspace."},
                status=status.HTTP_403_FORBIDDEN,
            )
        return super().update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        workspace = self.get_object()
        if not WorkspaceMembership.objects.filter(
            workspace=workspace,
            user=request.user,
            role=RoleChoices.OWNER,
        ).exists():
            return Response(
                {"detail": "Only a workspace owner can delete the workspace."},
                status=status.HTTP_403_FORBIDDEN,
            )
        return super().destroy(request, *args, **kwargs)

    def create(self, request, *args, **kwargs):
        """Create a new workspace and make the user the owner."""
        name = request.data.get("name")
        slug = request.data.get("slug")
        
        # If slug is not provided, generate one from name
        if not slug:
            slug = slugify(name)

        # Ensure slug is unique
        if Workspace.objects.filter(slug=slug).exists():
            return Response(
                {"slug": ["A workspace with this slug already exists."]},
                status=status.HTTP_400_BAD_REQUEST,
            )

        workspace = Workspace.objects.create(
            name=name,
            slug=slug,
            description=request.data.get("description", ""),
            owner=request.user,
        )

        # Add owner as a member
        WorkspaceMembership.objects.create(
            user=request.user,
            workspace=workspace,
            role=RoleChoices.OWNER,
        )

        serializer = self.get_serializer(workspace)
        return Response(serializer.data, status=status.HTTP_201_CREATED)



class BrandProfileViewSet(viewsets.ModelViewSet):
    """ViewSet for brand profile management."""

    serializer_class = BrandProfileSerializer
    permission_classes = [IsAuthenticated, IsWorkspaceMember]

    def get_workspace(self):
        """Get the workspace from URL parameters."""
        workspace_pk = self.kwargs.get("workspace_pk")
        return get_object_or_404(Workspace, id=workspace_pk)

    def get_queryset(self):
        """Return brand profiles for the current workspace."""
        workspace = self.get_workspace()
        return BrandProfile.objects.filter(workspace=workspace)

    def create(self, request, *args, **kwargs):
        """Create a new brand profile."""
        workspace = self.get_workspace()
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            serializer.save(workspace=workspace)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def update(self, request, *args, **kwargs):
        """Update a brand profile (only by editors/admins)."""
        self.permission_classes = [IsAuthenticated, IsWorkspaceMember, CanEditWorkspace]
        return super().update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        """Delete a brand profile (only by admins)."""
        self.permission_classes = [IsAuthenticated, IsWorkspaceMember, IsWorkspaceAdmin]
        return super().destroy(request, *args, **kwargs)


class ProjectPagination(PageNumberPagination):
    page_size = 12
    page_size_query_param = "page_size"
    max_page_size = 100


class ContentProjectViewSet(viewsets.ModelViewSet):
    """Workspace-isolated CRUD API for video content projects."""

    serializer_class = ContentProjectSerializer
    permission_classes = [IsAuthenticated, ContentProjectPermission]
    pagination_class = ProjectPagination
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ["name", "description", "topic", "niche", "keywords"]
    ordering_fields = ["updated_at", "created_at", "name", "status"]
    ordering = ["-updated_at"]

    def get_queryset(self):
        if not self.request.user.is_authenticated:
            return ContentProject.objects.none()

        base = ContentProject.objects.filter(
            workspace__memberships__user=self.request.user
        ).select_related("workspace", "owner")

        if self.action == "list":
            workspace_id = self.request.query_params.get("workspace")
            queryset = base.filter(workspace_id=workspace_id)
            status_filter = self.request.query_params.get("status")
            platform_filter = self.request.query_params.get("platform")
            if status_filter:
                queryset = queryset.filter(status=status_filter)
            if platform_filter:
                queryset = queryset.filter(platform=platform_filter)
            return queryset

        return base

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    def perform_update(self, serializer):
        serializer.save(workspace=self.get_object().workspace)

    @action(detail=False, methods=["get"])
    def summary(self, request):
        workspace_id = request.query_params.get("workspace")
        projects = ContentProject.objects.filter(
            workspace_id=workspace_id,
            workspace__memberships__user=request.user,
        )
        total = projects.count()
        status_counts = {
            choice: projects.filter(status=choice).count()
            for choice in ProjectStatus.values
        }
        recent = self.get_serializer(
            projects.order_by("-updated_at")[:4], many=True
        ).data
        return Response(
            {
                "total": total,
                "draft": status_counts[ProjectStatus.DRAFT],
                "in_progress": sum(
                    status_counts[value]
                    for value in [
                        ProjectStatus.PLANNING,
                        ProjectStatus.SCRIPT_READY,
                        ProjectStatus.IN_PRODUCTION,
                    ]
                ),
                "completed": status_counts[ProjectStatus.COMPLETED],
                "archived": status_counts[ProjectStatus.ARCHIVED],
                "recent": recent,
            }
        )

    @action(detail=True, methods=["post"])
    def archive(self, request, pk=None):
        project = self.get_object()
        if project.status == ProjectStatus.ARCHIVED:
            return Response(
                {"detail": "Project is already archived."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        project.status = ProjectStatus.ARCHIVED
        project.save(update_fields=["status", "updated_at"])
        return Response(
            self.get_serializer(project).data,
            status=status.HTTP_200_OK,
        )

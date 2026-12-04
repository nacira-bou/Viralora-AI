"""Permission classes for workspace-based access control."""

from rest_framework import permissions

from .models import WorkspaceMembership


class IsWorkspaceMember(permissions.BasePermission):
    """Allow access only to workspace members."""

    def has_permission(self, request, view):
        """Check if user is a member of the workspace."""
        if not request.user or not request.user.is_authenticated:
            return False

        # If no workspace is specified, allow (view will handle validation)
        workspace_id = view.kwargs.get("workspace_pk")
        if not workspace_id:
            return True

        try:
            membership = WorkspaceMembership.objects.get(user=request.user, workspace_id=workspace_id)
            return True
        except WorkspaceMembership.DoesNotExist:
            # User is not a member of this workspace
            return False
        except Exception:
            # Any other database error - deny access safely
            return False


class IsWorkspaceAdmin(permissions.BasePermission):
    """Allow access only to workspace admins."""

    def has_permission(self, request, view):
        """Check if user is an admin of the workspace."""
        if not request.user or not request.user.is_authenticated:
            return False

        workspace_id = view.kwargs.get("workspace_pk")
        if not workspace_id:
            return True

        try:
            membership = WorkspaceMembership.objects.get(
                user=request.user, workspace_id=workspace_id
            )
            return membership.is_admin
        except WorkspaceMembership.DoesNotExist:
            return False
        except Exception:
            # Any other database error - deny access safely
            return False


class CanEditWorkspace(permissions.BasePermission):
    """Allow editing only to users with edit permission."""

    def has_permission(self, request, view):
        """Check if user can edit in the workspace."""
        if not request.user or not request.user.is_authenticated:
            return False

        workspace_id = view.kwargs.get("workspace_pk")
        if not workspace_id:
            return True

        try:
            membership = WorkspaceMembership.objects.get(
                user=request.user, workspace_id=workspace_id
            )
            return membership.can_edit
        except WorkspaceMembership.DoesNotExist:
            return False
        except Exception:
            # Any other database error - deny access safely
            return False


class ContentProjectPermission(permissions.BasePermission):
    """Enforce project access according to workspace membership roles."""

    def _membership(self, request, workspace_id):
        try:
            return WorkspaceMembership.objects.filter(
                workspace_id=workspace_id, user=request.user
            ).first()
        except (TypeError, ValueError):
            return None

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False

        if view.action in {"list", "summary"}:
            workspace_id = request.query_params.get("workspace")
            return bool(workspace_id and self._membership(request, workspace_id))

        if view.action == "create":
            workspace_id = request.data.get("workspace")
            membership = workspace_id and self._membership(request, workspace_id)
            return bool(membership and membership.can_edit)

        if view.action in {"retrieve", "update", "partial_update", "destroy", "archive"}:
            return True

        return False

    def has_object_permission(self, request, view, obj):
        membership = self._membership(request, obj.workspace_id)
        if not membership:
            return False
        if request.method in permissions.SAFE_METHODS:
            return True
        if view.action == "destroy":
            return membership.is_admin
        return membership.can_edit

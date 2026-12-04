"""Permissions for project-linked AI content."""

from rest_framework.permissions import BasePermission, SAFE_METHODS

from apps.workspaces.models import WorkspaceMembership


class ProjectContentPermission(BasePermission):
    def _membership(self, request, workspace_id):
        return WorkspaceMembership.objects.filter(
            workspace_id=workspace_id, user=request.user
        ).first()

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        project_id = view.kwargs.get("project_pk")
        membership = WorkspaceMembership.objects.filter(
            workspace__projects__id=project_id, user=request.user
        ).first()
        if not membership:
            return False
        return request.method in SAFE_METHODS or membership.can_edit

    def has_object_permission(self, request, view, obj):
        project = obj.project if hasattr(obj, "project") else obj.script.project
        membership = self._membership(request, project.workspace_id)
        return bool(
            membership
            and (request.method in SAFE_METHODS or membership.can_edit)
        )

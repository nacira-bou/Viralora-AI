"""API tests for workspace-scoped content projects."""

from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from .models import (
    ContentProject,
    ProjectStatus,
    RoleChoices,
    Workspace,
    WorkspaceMembership,
)

User = get_user_model()


class ContentProjectApiTests(APITestCase):
    def setUp(self):
        self.owner = User.objects.create_user(
            email="owner-projects@example.com", password="pass123"
        )
        self.admin = User.objects.create_user(
            email="admin-projects@example.com", password="pass123"
        )
        self.editor = User.objects.create_user(
            email="editor-projects@example.com", password="pass123"
        )
        self.viewer = User.objects.create_user(
            email="viewer-projects@example.com", password="pass123"
        )
        self.outsider = User.objects.create_user(
            email="outsider-projects@example.com", password="pass123"
        )
        self.workspace = Workspace.objects.create(
            name="Project Workspace",
            slug="project-workspace",
            owner=self.owner,
        )
        self.other_workspace = Workspace.objects.create(
            name="Other Workspace",
            slug="other-project-workspace",
            owner=self.outsider,
        )
        for user, role in [
            (self.owner, RoleChoices.OWNER),
            (self.admin, RoleChoices.ADMIN),
            (self.editor, RoleChoices.EDITOR),
            (self.viewer, RoleChoices.VIEWER),
        ]:
            WorkspaceMembership.objects.create(
                user=user, workspace=self.workspace, role=role
            )
        WorkspaceMembership.objects.create(
            user=self.outsider,
            workspace=self.other_workspace,
            role=RoleChoices.OWNER,
        )
        self.payload = {
            "workspace": self.workspace.id,
            "name": "Launch teaser",
            "description": "A concise product teaser.",
            "topic": "Introduce the new feature",
            "niche": "Productivity",
            "target_audience": "Solo creators",
            "content_objective": "Drive awareness",
            "platform": "tiktok",
            "video_format": "short_form",
            "language": "English",
            "tone_of_voice": "Authentic",
            "content_style": "Founder-led",
            "call_to_action": "Try the feature",
            "keywords": ["productivity", "creators"],
            "target_duration_seconds": 30,
            "aspect_ratio": "9:16",
            "video_type": "organic",
            "complexity": "standard",
            "status": "draft",
        }

    def authenticate(self, user):
        self.client.force_authenticate(user=user)

    def create_project(self, **overrides):
        values = {
            "workspace": self.workspace,
            "owner": self.owner,
            "name": "Existing project",
            "topic": "Existing topic",
        }
        values.update(overrides)
        return ContentProject.objects.create(**values)

    def test_missing_authentication_is_rejected(self):
        response = self.client.get(
            f"/api/v1/projects/?workspace={self.workspace.id}"
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_create_project(self):
        self.authenticate(self.editor)
        response = self.client.post("/api/v1/projects/", self.payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        project = ContentProject.objects.get(pk=response.data["id"])
        self.assertEqual(project.workspace, self.workspace)
        self.assertEqual(project.owner, self.editor)

    def test_create_requires_authorized_workspace(self):
        self.authenticate(self.editor)
        response = self.client.post(
            "/api/v1/projects/",
            {**self.payload, "workspace": self.other_workspace.id},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertFalse(
            ContentProject.objects.filter(workspace=self.other_workspace).exists()
        )

    def test_invalid_workspace_identifier_is_rejected_cleanly(self):
        self.authenticate(self.editor)
        list_response = self.client.get("/api/v1/projects/?workspace=not-an-id")
        create_response = self.client.post(
            "/api/v1/projects/",
            {**self.payload, "workspace": "not-an-id"},
            format="json",
        )
        self.assertEqual(list_response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(create_response.status_code, status.HTTP_403_FORBIDDEN)

    def test_create_rejects_viewer_and_invalid_duration(self):
        self.authenticate(self.viewer)
        denied = self.client.post("/api/v1/projects/", self.payload, format="json")
        self.assertEqual(denied.status_code, status.HTTP_403_FORBIDDEN)

        self.authenticate(self.editor)
        invalid = self.client.post(
            "/api/v1/projects/",
            {**self.payload, "target_duration_seconds": 2},
            format="json",
        )
        self.assertEqual(invalid.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("target_duration_seconds", invalid.data)

    def test_list_is_scoped_and_supports_search_filters_and_ordering(self):
        first = self.create_project(
            name="Alpha launch", platform="tiktok", status=ProjectStatus.DRAFT
        )
        second = self.create_project(
            name="Beta education",
            platform="youtube_shorts",
            status=ProjectStatus.PLANNING,
        )
        self.create_project(
            workspace=self.other_workspace,
            owner=self.outsider,
            name="Secret outsider project",
        )
        self.authenticate(self.viewer)
        response = self.client.get(
            f"/api/v1/projects/?workspace={self.workspace.id}&search=Alpha"
            "&status=draft&platform=tiktok&ordering=name"
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(response.data["results"][0]["id"], first.id)
        self.assertNotEqual(response.data["results"][0]["id"], second.id)
        self.assertNotContains(response, "Secret outsider project")

    def test_retrieve_update_delete_permissions_by_role(self):
        project = self.create_project()
        detail_url = f"/api/v1/projects/{project.id}/"

        self.authenticate(self.viewer)
        self.assertEqual(self.client.get(detail_url).status_code, status.HTTP_200_OK)
        self.assertEqual(
            self.client.patch(detail_url, {"name": "Viewer edit"}, format="json").status_code,
            status.HTTP_403_FORBIDDEN,
        )

        self.authenticate(self.editor)
        updated = self.client.patch(
            detail_url, {"name": "Editor update"}, format="json"
        )
        self.assertEqual(updated.status_code, status.HTTP_200_OK)
        self.assertEqual(updated.data["name"], "Editor update")
        self.assertEqual(
            self.client.delete(detail_url).status_code, status.HTTP_403_FORBIDDEN
        )

        self.authenticate(self.admin)
        self.assertEqual(self.client.delete(detail_url).status_code, status.HTTP_204_NO_CONTENT)

    def test_detail_does_not_leak_other_workspace_project(self):
        project = self.create_project(
            workspace=self.other_workspace,
            owner=self.outsider,
            name="Private project",
        )
        self.authenticate(self.editor)
        response = self.client.get(f"/api/v1/projects/{project.id}/")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_project_workspace_cannot_change_during_edit(self):
        project = self.create_project()
        self.authenticate(self.editor)
        response = self.client.patch(
            f"/api/v1/projects/{project.id}/",
            {"workspace": self.other_workspace.id},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        project.refresh_from_db()
        self.assertEqual(project.workspace, self.workspace)

    def test_archive_project(self):
        project = self.create_project()
        self.authenticate(self.editor)
        response = self.client.post(f"/api/v1/projects/{project.id}/archive/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        project.refresh_from_db()
        self.assertEqual(project.status, ProjectStatus.ARCHIVED)

        second = self.client.post(f"/api/v1/projects/{project.id}/archive/")
        self.assertEqual(second.status_code, status.HTTP_400_BAD_REQUEST)

    def test_admin_and_owner_can_manage_projects_created_by_others(self):
        project = self.create_project(owner=self.editor)
        self.authenticate(self.owner)
        self.assertEqual(
            self.client.patch(
                f"/api/v1/projects/{project.id}/",
                {"description": "Owner update"},
                format="json",
            ).status_code,
            status.HTTP_200_OK,
        )

    def test_summary_uses_actual_workspace_project_counts(self):
        self.create_project(status=ProjectStatus.DRAFT)
        self.create_project(status=ProjectStatus.IN_PRODUCTION)
        self.create_project(status=ProjectStatus.COMPLETED)
        self.authenticate(self.viewer)
        response = self.client.get(
            f"/api/v1/projects/summary/?workspace={self.workspace.id}"
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["total"], 3)
        self.assertEqual(response.data["draft"], 1)
        self.assertEqual(response.data["in_progress"], 1)
        self.assertEqual(response.data["completed"], 1)

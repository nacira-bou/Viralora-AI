from unittest.mock import patch

from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from apps.workspaces.models import (
    ContentProject,
    RoleChoices,
    Workspace,
    WorkspaceMembership,
)

from ..models import (
    ContentIdea,
    GenerationRun,
    GenerationStatus,
    IdeaStatus,
    Script,
    ScriptStatus,
)
from ..providers.base import AIProviderError

User = get_user_model()


class AIContentApiTests(APITestCase):
    def setUp(self):
        self.owner = User.objects.create_user(
            email="ai-owner@example.com", password="pass123"
        )
        self.editor = User.objects.create_user(
            email="ai-editor@example.com", password="pass123"
        )
        self.viewer = User.objects.create_user(
            email="ai-viewer@example.com", password="pass123"
        )
        self.outsider = User.objects.create_user(
            email="ai-outsider@example.com", password="pass123"
        )
        self.workspace = Workspace.objects.create(
            name="AI workspace", slug="ai-workspace", owner=self.owner
        )
        for user, role in [
            (self.owner, RoleChoices.OWNER),
            (self.editor, RoleChoices.EDITOR),
            (self.viewer, RoleChoices.VIEWER),
        ]:
            WorkspaceMembership.objects.create(
                user=user, workspace=self.workspace, role=role
            )
        self.other_workspace = Workspace.objects.create(
            name="Other AI workspace",
            slug="other-ai-workspace",
            owner=self.outsider,
        )
        WorkspaceMembership.objects.create(
            user=self.outsider,
            workspace=self.other_workspace,
            role=RoleChoices.OWNER,
        )
        self.project = ContentProject.objects.create(
            workspace=self.workspace,
            owner=self.owner,
            name="Creator workflow",
            description="Practical creator workflow",
            topic="Turn one idea into a repeatable short-form workflow",
            niche="Creator productivity",
            target_audience="Independent creators",
            content_objective="Teach a useful process",
            platform="tiktok",
            language="English",
            tone_of_voice="Authentic",
            content_style="Direct camera",
            call_to_action="Save the workflow",
            keywords=["creator", "workflow"],
            target_duration_seconds=45,
        )
        self.other_project = ContentProject.objects.create(
            workspace=self.other_workspace,
            owner=self.outsider,
            name="Private project",
            topic="Private topic",
        )

    def authenticate(self, user):
        self.client.force_authenticate(user=user)

    def create_idea(self, **overrides):
        values = {
            "project": self.project,
            "created_by": self.owner,
            "title": "Workflow angle",
            "hook": "One idea can power a week of content.",
            "concept": "Show a repeatable creative workflow.",
            "keywords": ["workflow"],
        }
        values.update(overrides)
        return ContentIdea.objects.create(**values)

    def test_missing_authentication_and_outsider_are_rejected(self):
        url = f"/api/v1/projects/{self.project.id}/ideas/"
        self.assertEqual(self.client.get(url).status_code, status.HTTP_403_FORBIDDEN)
        self.authenticate(self.outsider)
        self.assertEqual(self.client.get(url).status_code, status.HTTP_403_FORBIDDEN)

    def test_generate_and_list_ideas(self):
        self.authenticate(self.editor)
        response = self.client.post(
            f"/api/v1/projects/{self.project.id}/ideas/generate/",
            {"count": 3, "direction": "Use an unexpected first-person angle"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(len(response.data["ideas"]), 3)
        self.assertEqual(ContentIdea.objects.filter(project=self.project).count(), 3)
        run = GenerationRun.objects.get(pk=response.data["generation"]["id"])
        self.assertEqual(run.status, GenerationStatus.SUCCEEDED)
        self.assertEqual(run.provider, "mock")

        listed = self.client.get(f"/api/v1/projects/{self.project.id}/ideas/")
        self.assertEqual(listed.status_code, status.HTTP_200_OK)
        self.assertEqual(listed.data["count"], 3)

    def test_new_generation_archives_and_replaces_active_idea_set(self):
        first = self.create_idea(title="Old active idea")
        archived = self.create_idea(title="Already archived", status=IdeaStatus.ARCHIVED)
        self.authenticate(self.editor)
        response = self.client.post(
            f"/api/v1/projects/{self.project.id}/ideas/generate/",
            {"count": 3},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        first.refresh_from_db()
        archived.refresh_from_db()
        self.assertEqual(first.status, IdeaStatus.ARCHIVED)
        self.assertEqual(archived.status, IdeaStatus.ARCHIVED)
        active = ContentIdea.objects.filter(project=self.project).exclude(
            status=IdeaStatus.ARCHIVED
        )
        self.assertEqual(active.count(), 3)
        listed = self.client.get(f"/api/v1/projects/{self.project.id}/ideas/")
        self.assertEqual(listed.data["count"], 3)

    def test_viewer_can_read_but_cannot_generate_or_modify_ideas(self):
        idea = self.create_idea()
        self.authenticate(self.viewer)
        self.assertEqual(
            self.client.get(f"/api/v1/projects/{self.project.id}/ideas/").status_code,
            status.HTTP_200_OK,
        )
        generate = self.client.post(
            f"/api/v1/projects/{self.project.id}/ideas/generate/",
            {"count": 1},
            format="json",
        )
        update = self.client.patch(
            f"/api/v1/projects/{self.project.id}/ideas/{idea.id}/",
            {"title": "Viewer edit"},
            format="json",
        )
        self.assertEqual(generate.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(update.status_code, status.HTTP_403_FORBIDDEN)

    def test_select_idea_enforces_single_selected_idea(self):
        first = self.create_idea(title="First")
        second = self.create_idea(title="Second")
        self.authenticate(self.editor)
        first_url = (
            f"/api/v1/projects/{self.project.id}/ideas/{first.id}/select/"
        )
        second_url = (
            f"/api/v1/projects/{self.project.id}/ideas/{second.id}/select/"
        )
        self.assertEqual(self.client.post(first_url).status_code, status.HTTP_200_OK)
        self.assertEqual(self.client.post(second_url).status_code, status.HTTP_200_OK)
        first.refresh_from_db()
        second.refresh_from_db()
        self.assertEqual(first.status, IdeaStatus.SUGGESTED)
        self.assertEqual(second.status, IdeaStatus.SELECTED)

    def test_manual_idea_creation_validation_and_favorite_update(self):
        self.authenticate(self.editor)
        invalid = self.client.post(
            f"/api/v1/projects/{self.project.id}/ideas/",
            {"title": " ", "concept": ""},
            format="json",
        )
        self.assertEqual(invalid.status_code, status.HTTP_400_BAD_REQUEST)
        created = self.client.post(
            f"/api/v1/projects/{self.project.id}/ideas/",
            {
                "title": "Manual angle",
                "hook": "Stop overthinking the first minute.",
                "concept": "A creator workflow with one clear decision.",
                "keywords": ["creator", "workflow"],
            },
            format="json",
        )
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)
        updated = self.client.patch(
            f"/api/v1/projects/{self.project.id}/ideas/{created.data['id']}/",
            {"is_favorite": True},
            format="json",
        )
        self.assertTrue(updated.data["is_favorite"])

    def test_script_generation_creates_immutable_versions(self):
        idea = self.create_idea()
        self.authenticate(self.editor)
        response = self.client.post(
            f"/api/v1/projects/{self.project.id}/scripts/generate/",
            {
                "idea_id": idea.id,
                "title": "Workflow script",
                "direction": "Make the opening more direct",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        script_id = response.data["script"]["id"]
        script = Script.objects.get(pk=script_id)
        self.assertEqual(script.source_idea, idea)
        self.assertEqual(script.versions.count(), 1)
        self.assertEqual(script.current_version.version_number, 1)

        generated = self.client.post(
            f"/api/v1/projects/{self.project.id}/scripts/{script.id}/versions/",
            {"mode": "generate", "direction": "Add a sharper example"},
            format="json",
        )
        self.assertEqual(generated.status_code, status.HTTP_201_CREATED)
        script.refresh_from_db()
        self.assertEqual(script.versions.count(), 2)
        self.assertEqual(script.current_version.version_number, 2)

    def test_manual_script_version_and_approval(self):
        idea = self.create_idea()
        script = Script.objects.create(
            project=self.project,
            source_idea=idea,
            created_by=self.owner,
            title="Manual script",
        )
        self.authenticate(self.editor)
        created = self.client.post(
            f"/api/v1/projects/{self.project.id}/scripts/{script.id}/versions/",
            {
                "mode": "manual",
                "content": {
                    "hook": "This one shift changes the workflow.",
                    "body": "Start with the outcome and work backward.",
                    "cta": "Save this process.",
                },
            },
            format="json",
        )
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)
        version_id = created.data["version"]["id"]
        approval = self.client.post(
            f"/api/v1/projects/{self.project.id}/scripts/{script.id}/approve/",
            {"version_id": version_id},
            format="json",
        )
        self.assertEqual(approval.status_code, status.HTTP_200_OK)
        self.assertEqual(approval.data["status"], ScriptStatus.APPROVED)

    def test_approval_is_unique_per_project_and_project_links_are_validated(self):
        idea = self.create_idea()
        first = Script.objects.create(
            project=self.project,
            source_idea=idea,
            created_by=self.owner,
            title="First",
            status=ScriptStatus.APPROVED,
        )
        second = Script.objects.create(
            project=self.project,
            source_idea=idea,
            created_by=self.owner,
            title="Second",
        )
        self.authenticate(self.editor)
        version_response = self.client.post(
            f"/api/v1/projects/{self.project.id}/scripts/{second.id}/versions/",
            {
                "mode": "manual",
                "content": {"hook": "Hook", "body": "Body", "cta": "CTA"},
            },
            format="json",
        )
        approval = self.client.post(
            f"/api/v1/projects/{self.project.id}/scripts/{second.id}/approve/",
            {"version_id": version_response.data["version"]["id"]},
            format="json",
        )
        self.assertEqual(approval.status_code, status.HTTP_200_OK)
        first.refresh_from_db()
        second.refresh_from_db()
        self.assertEqual(first.status, ScriptStatus.REVIEWED)
        self.assertEqual(second.status, ScriptStatus.APPROVED)

        foreign_idea = self.create_idea(project=self.other_project)
        invalid = self.client.post(
            f"/api/v1/projects/{self.project.id}/scripts/generate/",
            {"idea_id": foreign_idea.id},
            format="json",
        )
        self.assertEqual(invalid.status_code, status.HTTP_404_NOT_FOUND)

    def test_viewer_cannot_generate_script_versions_or_delete(self):
        idea = self.create_idea()
        script = Script.objects.create(
            project=self.project,
            source_idea=idea,
            created_by=self.owner,
            title="Read only",
        )
        self.authenticate(self.viewer)
        response = self.client.post(
            f"/api/v1/projects/{self.project.id}/scripts/{script.id}/versions/",
            {"mode": "generate"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(
            self.client.delete(
                f"/api/v1/projects/{self.project.id}/scripts/{script.id}/"
            ).status_code,
            status.HTTP_403_FORBIDDEN,
        )

    def test_generation_failure_is_recorded_safely(self):
        class FailingProvider:
            name = "failing"
            model = "failing-v1"

            def generate_ideas(self, *args, **kwargs):
                raise AIProviderError("Provider unavailable.")

        self.authenticate(self.editor)
        with patch(
            "apps.ai_content.services.get_provider",
            return_value=FailingProvider(),
        ):
            response = self.client.post(
                f"/api/v1/projects/{self.project.id}/ideas/generate/",
                {"count": 1},
                format="json",
            )
        self.assertEqual(response.status_code, status.HTTP_502_BAD_GATEWAY)
        run = GenerationRun.objects.get(project=self.project)
        self.assertEqual(run.status, GenerationStatus.FAILED)
        self.assertEqual(run.error_message, "Provider unavailable.")

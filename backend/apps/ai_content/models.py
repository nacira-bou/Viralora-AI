"""Models for project-linked AI ideas, scripts, and generation provenance."""

from django.contrib.auth import get_user_model
from django.db import models

User = get_user_model()


class IdeaStatus(models.TextChoices):
    SUGGESTED = "suggested", "Suggested"
    SELECTED = "selected", "Selected"
    ARCHIVED = "archived", "Archived"


class ScriptStatus(models.TextChoices):
    DRAFT = "draft", "Draft"
    GENERATED = "generated", "Generated"
    REVIEWED = "reviewed", "Reviewed"
    APPROVED = "approved", "Approved"


class GenerationStatus(models.TextChoices):
    RUNNING = "running", "Running"
    SUCCEEDED = "succeeded", "Succeeded"
    FAILED = "failed", "Failed"


class GenerationKind(models.TextChoices):
    IDEAS = "ideas", "Ideas"
    SCRIPT = "script", "Script"


class GenerationRun(models.Model):
    project = models.ForeignKey(
        "workspaces.ContentProject",
        on_delete=models.CASCADE,
        related_name="generation_runs",
    )
    requested_by = models.ForeignKey(
        User, on_delete=models.PROTECT, related_name="ai_generation_runs"
    )
    kind = models.CharField(max_length=20, choices=GenerationKind.choices)
    status = models.CharField(
        max_length=20,
        choices=GenerationStatus.choices,
        default=GenerationStatus.RUNNING,
        db_index=True,
    )
    provider = models.CharField(max_length=100)
    model = models.CharField(max_length=100, blank=True)
    prompt_version = models.CharField(max_length=100)
    input_context = models.JSONField(default=dict)
    output = models.JSONField(default=dict, blank=True)
    error_message = models.TextField(blank=True)
    latency_ms = models.PositiveIntegerField(null=True, blank=True)
    started_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-started_at"]


class ContentIdea(models.Model):
    project = models.ForeignKey(
        "workspaces.ContentProject",
        on_delete=models.CASCADE,
        related_name="ideas",
    )
    created_by = models.ForeignKey(
        User, on_delete=models.PROTECT, related_name="content_ideas"
    )
    title = models.CharField(max_length=255)
    hook = models.TextField(blank=True)
    concept = models.TextField()
    rationale = models.TextField(blank=True)
    keywords = models.JSONField(default=list, blank=True)
    status = models.CharField(
        max_length=20, choices=IdeaStatus.choices, default=IdeaStatus.SUGGESTED
    )
    is_favorite = models.BooleanField(default=False)
    generation_run = models.ForeignKey(
        GenerationRun,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="ideas",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-is_favorite", "-updated_at"]
        indexes = [
            models.Index(
                fields=["project", "status"],
                name="idea_project_status_idx",
            )
        ]

    def __str__(self):
        return self.title


class Script(models.Model):
    project = models.ForeignKey(
        "workspaces.ContentProject",
        on_delete=models.CASCADE,
        related_name="scripts",
    )
    source_idea = models.ForeignKey(
        ContentIdea,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="scripts",
    )
    created_by = models.ForeignKey(
        User, on_delete=models.PROTECT, related_name="scripts"
    )
    title = models.CharField(max_length=255)
    status = models.CharField(
        max_length=20, choices=ScriptStatus.choices, default=ScriptStatus.DRAFT
    )
    current_version = models.ForeignKey(
        "ScriptVersion",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="+",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]
        indexes = [
            models.Index(
                fields=["project", "status"],
                name="script_project_status_idx",
            )
        ]

    def __str__(self):
        return self.title


class ScriptVersion(models.Model):
    script = models.ForeignKey(
        Script, on_delete=models.CASCADE, related_name="versions"
    )
    created_by = models.ForeignKey(
        User, on_delete=models.PROTECT, related_name="script_versions"
    )
    version_number = models.PositiveIntegerField()
    content = models.JSONField(default=dict)
    rendered_text = models.TextField()
    notes = models.TextField(blank=True)
    generation_run = models.ForeignKey(
        GenerationRun,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="script_versions",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-version_number"]
        constraints = [
            models.UniqueConstraint(
                fields=["script", "version_number"],
                name="unique_script_version_number",
            )
        ]

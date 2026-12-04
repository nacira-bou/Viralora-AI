"""Models for workspace management and memberships."""

from django.contrib.auth import get_user_model
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models

User = get_user_model()


class RoleChoices(models.TextChoices):
    """Available roles in a workspace."""

    OWNER = "owner", "Owner"
    ADMIN = "admin", "Admin"
    EDITOR = "editor", "Editor"
    VIEWER = "viewer", "Viewer"


class Workspace(models.Model):
    """Represents a workspace/team in Viralora."""

    name = models.CharField(max_length=255)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)
    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name="owned_workspaces")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.name


class WorkspaceMembership(models.Model):
    """Links a user to a workspace with a specific role."""

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="workspace_memberships")
    workspace = models.ForeignKey(
        Workspace, on_delete=models.CASCADE, related_name="memberships"
    )
    role = models.CharField(max_length=20, choices=RoleChoices.choices)
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "workspace")
        ordering = ["-joined_at"]

    def __str__(self):
        return f"{self.user.email} - {self.workspace.name} ({self.role})"

    @property
    def is_admin(self):
        """Check if user is admin or owner."""
        return self.role in {RoleChoices.OWNER, RoleChoices.ADMIN}

    @property
    def can_edit(self):
        """Check if user can edit."""
        return self.role in {RoleChoices.OWNER, RoleChoices.ADMIN, RoleChoices.EDITOR}


class BrandProfile(models.Model):
    """Brand profile for content creation within a workspace."""

    workspace = models.ForeignKey(
        Workspace, on_delete=models.CASCADE, related_name="brand_profiles"
    )
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    business_category = models.CharField(max_length=255, blank=True)
    industry = models.CharField(max_length=255, blank=True)
    target_audience = models.TextField(blank=True)
    target_age_range = models.CharField(max_length=100, blank=True)
    target_countries = models.TextField(
        blank=True, help_text="Comma-separated list of countries"
    )
    preferred_languages = models.TextField(
        blank=True, help_text="Comma-separated list of language codes"
    )
    brand_tone = models.TextField(blank=True)
    brand_personality = models.TextField(blank=True)
    marketing_goals = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("workspace", "name")
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} ({self.workspace.name})"


class ProjectPlatform(models.TextChoices):
    TIKTOK = "tiktok", "TikTok"
    INSTAGRAM_REELS = "instagram_reels", "Instagram Reels"
    YOUTUBE_SHORTS = "youtube_shorts", "YouTube Shorts"
    PLATFORM_INDEPENDENT = "platform_independent", "Platform Independent"


class ProjectVideoFormat(models.TextChoices):
    SHORT_FORM = "short_form", "Short-form"
    STORY = "story", "Story"
    CAROUSEL = "carousel", "Carousel"
    EXPLAINER = "explainer", "Explainer"


class ProjectVideoType(models.TextChoices):
    ORGANIC = "organic", "Organic Content"
    AD = "ad", "Advertisement"
    EDUCATIONAL = "educational", "Educational"
    ENTERTAINMENT = "entertainment", "Entertainment"
    PRODUCT = "product", "Product Showcase"


class ProjectComplexity(models.TextChoices):
    SIMPLE = "simple", "Simple"
    STANDARD = "standard", "Standard"
    ADVANCED = "advanced", "Advanced"


class ProjectStatus(models.TextChoices):
    DRAFT = "draft", "Draft"
    PLANNING = "planning", "Planning"
    SCRIPT_READY = "script_ready", "Script Ready"
    IN_PRODUCTION = "in_production", "In Production"
    COMPLETED = "completed", "Completed"
    ARCHIVED = "archived", "Archived"


class ContentProject(models.Model):
    """Workspace-scoped container for a short-form content project."""

    workspace = models.ForeignKey(
        Workspace, on_delete=models.CASCADE, related_name="projects"
    )
    owner = models.ForeignKey(
        User, on_delete=models.PROTECT, related_name="content_projects"
    )
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    niche = models.CharField(max_length=255, blank=True)
    target_audience = models.TextField(blank=True)
    content_objective = models.CharField(max_length=255, blank=True)
    platform = models.CharField(
        max_length=32,
        choices=ProjectPlatform.choices,
        default=ProjectPlatform.TIKTOK,
    )
    video_format = models.CharField(
        max_length=32,
        choices=ProjectVideoFormat.choices,
        default=ProjectVideoFormat.SHORT_FORM,
    )
    language = models.CharField(max_length=100, default="English")
    tone_of_voice = models.CharField(max_length=255, blank=True)
    content_style = models.CharField(max_length=255, blank=True)
    topic = models.TextField()
    call_to_action = models.CharField(max_length=255, blank=True)
    keywords = models.JSONField(default=list, blank=True)
    target_duration_seconds = models.PositiveSmallIntegerField(
        default=30,
        validators=[MinValueValidator(5), MaxValueValidator(600)],
    )
    aspect_ratio = models.CharField(max_length=20, default="9:16")
    video_type = models.CharField(
        max_length=32,
        choices=ProjectVideoType.choices,
        default=ProjectVideoType.ORGANIC,
    )
    complexity = models.CharField(
        max_length=20,
        choices=ProjectComplexity.choices,
        default=ProjectComplexity.STANDARD,
    )
    status = models.CharField(
        max_length=20,
        choices=ProjectStatus.choices,
        default=ProjectStatus.DRAFT,
        db_index=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True, db_index=True)

    class Meta:
        ordering = ["-updated_at", "-created_at"]
        indexes = [
            models.Index(
                fields=["workspace", "status"],
                name="project_ws_status_idx",
            ),
            models.Index(
                fields=["workspace", "platform"],
                name="project_ws_platform_idx",
            ),
            models.Index(
                fields=["workspace", "updated_at"],
                name="project_ws_updated_idx",
            ),
        ]

    def __str__(self):
        return f"{self.name} ({self.workspace.name})"

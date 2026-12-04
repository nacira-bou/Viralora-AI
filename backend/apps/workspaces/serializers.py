"""Serializers for workspace management."""

from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import BrandProfile, ContentProject, Workspace, WorkspaceMembership

User = get_user_model()


class WorkspaceMembershipSerializer(serializers.ModelSerializer):
    """Serializer for workspace membership."""

    user_email = serializers.CharField(source="user.email", read_only=True)
    user_name = serializers.CharField(source="user.full_name", read_only=True)

    class Meta:
        model = WorkspaceMembership
        fields = ["id", "user", "user_email", "user_name", "role", "joined_at"]
        read_only_fields = ["joined_at"]


class WorkspaceSerializer(serializers.ModelSerializer):
    """Serializer for workspace."""

    memberships = WorkspaceMembershipSerializer(many=True, read_only=True)
    owner_name = serializers.CharField(source="owner.full_name", read_only=True)

    class Meta:
        model = Workspace
        fields = ["id", "name", "slug", "description", "owner", "owner_name", "memberships", "created_at", "updated_at"]
        read_only_fields = ["owner", "created_at", "updated_at"]


class BrandProfileSerializer(serializers.ModelSerializer):
    """Serializer for brand profile."""

    class Meta:
        model = BrandProfile
        fields = [
            "id",
            "name",
            "description",
            "business_category",
            "industry",
            "target_audience",
            "target_age_range",
            "target_countries",
            "preferred_languages",
            "brand_tone",
            "brand_personality",
            "marketing_goals",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["created_at", "updated_at"]


class ContentProjectSerializer(serializers.ModelSerializer):
    """Serializer for workspace-scoped video content projects."""

    workspace_name = serializers.CharField(source="workspace.name", read_only=True)
    owner_name = serializers.CharField(source="owner.full_name", read_only=True)

    class Meta:
        model = ContentProject
        fields = [
            "id",
            "workspace",
            "workspace_name",
            "owner",
            "owner_name",
            "name",
            "description",
            "niche",
            "target_audience",
            "content_objective",
            "platform",
            "video_format",
            "language",
            "tone_of_voice",
            "content_style",
            "topic",
            "call_to_action",
            "keywords",
            "target_duration_seconds",
            "aspect_ratio",
            "video_type",
            "complexity",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "owner",
            "owner_name",
            "workspace_name",
            "created_at",
            "updated_at",
        ]

    def validate_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Project name is required.")
        return value

    def validate_topic(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Topic or main idea is required.")
        return value

    def validate_keywords(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("Keywords must be a list.")
        cleaned = []
        for keyword in value:
            if not isinstance(keyword, str):
                raise serializers.ValidationError("Each keyword must be text.")
            item = keyword.strip()
            if item and item not in cleaned:
                cleaned.append(item)
        return cleaned[:20]

    def validate(self, attrs):
        request = self.context.get("request")
        if self.instance and "workspace" in attrs:
            if attrs["workspace"].pk != self.instance.workspace_id:
                raise serializers.ValidationError(
                    {"workspace": "A project's workspace cannot be changed."}
                )
        if request and self.instance is None:
            workspace = attrs.get("workspace")
            if not workspace:
                raise serializers.ValidationError(
                    {"workspace": "An authorized workspace is required."}
                )
            if not WorkspaceMembership.objects.filter(
                workspace=workspace, user=request.user
            ).exists():
                raise serializers.ValidationError(
                    {"workspace": "Workspace is unavailable."}
                )
        return attrs

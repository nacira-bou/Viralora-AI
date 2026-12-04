"""Serializers for AI content records and mutation inputs."""

from rest_framework import serializers

from .models import ContentIdea, GenerationRun, Script, ScriptVersion


class GenerationRunSerializer(serializers.ModelSerializer):
    class Meta:
        model = GenerationRun
        fields = [
            "id",
            "kind",
            "status",
            "provider",
            "model",
            "prompt_version",
            "latency_ms",
            "started_at",
            "completed_at",
            "error_message",
        ]
        read_only_fields = fields


class ContentIdeaSerializer(serializers.ModelSerializer):
    created_by_name = serializers.CharField(
        source="created_by.full_name", read_only=True
    )
    generation = GenerationRunSerializer(
        source="generation_run", read_only=True
    )

    class Meta:
        model = ContentIdea
        fields = [
            "id",
            "project",
            "created_by",
            "created_by_name",
            "title",
            "hook",
            "concept",
            "rationale",
            "keywords",
            "status",
            "is_favorite",
            "generation",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "project",
            "created_by",
            "created_by_name",
            "generation",
            "created_at",
            "updated_at",
        ]

    def validate_keywords(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("Keywords must be a list.")
        cleaned = []
        for item in value:
            if not isinstance(item, str):
                raise serializers.ValidationError("Each keyword must be text.")
            keyword = item.strip()
            if keyword and keyword not in cleaned:
                cleaned.append(keyword)
        return cleaned[:20]

    def validate_title(self, value):
        if not value.strip():
            raise serializers.ValidationError("Title is required.")
        return value.strip()

    def validate_concept(self, value):
        if not value.strip():
            raise serializers.ValidationError("Concept is required.")
        return value.strip()


class IdeaGenerationSerializer(serializers.Serializer):
    count = serializers.IntegerField(required=False, default=5, min_value=1, max_value=10)
    direction = serializers.CharField(required=False, default="", allow_blank=True, max_length=1000)


class ScriptVersionSerializer(serializers.ModelSerializer):
    created_by_name = serializers.CharField(
        source="created_by.full_name", read_only=True
    )
    generation = GenerationRunSerializer(
        source="generation_run", read_only=True
    )

    class Meta:
        model = ScriptVersion
        fields = [
            "id",
            "script",
            "created_by",
            "created_by_name",
            "version_number",
            "content",
            "rendered_text",
            "notes",
            "generation",
            "created_at",
        ]
        read_only_fields = fields


class ScriptSerializer(serializers.ModelSerializer):
    created_by_name = serializers.CharField(
        source="created_by.full_name", read_only=True
    )
    source_idea_title = serializers.CharField(
        source="source_idea.title", read_only=True, allow_null=True
    )
    current_version = ScriptVersionSerializer(read_only=True)
    version_count = serializers.IntegerField(
        source="versions.count", read_only=True
    )

    class Meta:
        model = Script
        fields = [
            "id",
            "project",
            "source_idea",
            "source_idea_title",
            "created_by",
            "created_by_name",
            "title",
            "status",
            "current_version",
            "version_count",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "project",
            "created_by",
            "source_idea_title",
            "created_by_name",
            "status",
            "current_version",
            "version_count",
            "created_at",
            "updated_at",
        ]

    def validate_title(self, value):
        if not value.strip():
            raise serializers.ValidationError("Title is required.")
        return value.strip()

    def validate_source_idea(self, value):
        project = self.context.get("project")
        if project and value.project_id != project.id:
            raise serializers.ValidationError(
                "The selected idea does not belong to this project."
            )
        return value


class ScriptGenerateSerializer(serializers.Serializer):
    idea_id = serializers.IntegerField(required=False)
    title = serializers.CharField(required=False, allow_blank=True, max_length=255)
    direction = serializers.CharField(required=False, default="", allow_blank=True, max_length=1000)


class ManualVersionSerializer(serializers.Serializer):
    hook = serializers.CharField(max_length=3000)
    body = serializers.CharField(max_length=12000)
    cta = serializers.CharField(required=False, allow_blank=True, max_length=1000)
    notes = serializers.CharField(required=False, allow_blank=True, max_length=2000)

    def validate(self, attrs):
        if not attrs["hook"].strip() or not attrs["body"].strip():
            raise serializers.ValidationError("Hook and script body are required.")
        return {
            "content": {
                "hook": attrs["hook"].strip(),
                "body": attrs["body"].strip(),
                "cta": attrs.get("cta", "").strip(),
                "notes": attrs.get("notes", "").strip(),
            },
            "notes": attrs.get("notes", "").strip(),
        }


class VersionRequestSerializer(serializers.Serializer):
    mode = serializers.ChoiceField(choices=["generate", "manual"])
    direction = serializers.CharField(required=False, allow_blank=True, max_length=1000)
    content = ManualVersionSerializer(required=False)

    def validate(self, attrs):
        if attrs["mode"] == "manual" and not attrs.get("content"):
            raise serializers.ValidationError(
                {"content": "Manual script content is required."}
            )
        return attrs

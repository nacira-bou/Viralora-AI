"""REST endpoints for project ideas, scripts, versions, and generation runs."""

from django.shortcuts import get_object_or_404
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.workspaces.models import ContentProject

from .models import ContentIdea, GenerationRun, Script, ScriptVersion
from .permissions import ProjectContentPermission
from .providers.base import AIProviderError
from .serializers import (
    ContentIdeaSerializer,
    GenerationRunSerializer,
    IdeaGenerationSerializer,
    ScriptGenerateSerializer,
    ScriptSerializer,
    ScriptVersionSerializer,
    VersionRequestSerializer,
)
from .services import (
    approve_script,
    create_manual_version,
    generate_ideas,
    generate_script_version,
    select_idea,
)
from .throttles import AIGenerationThrottle


class AIContentPagination(PageNumberPagination):
    page_size = 20
    max_page_size = 100
    page_size_query_param = "page_size"


class ProjectContentMixin:
    permission_classes = [IsAuthenticated, ProjectContentPermission]

    def get_project(self):
        return get_object_or_404(
            ContentProject.objects.filter(
                workspace__memberships__user=self.request.user
            ),
            pk=self.kwargs["project_pk"],
        )

    def provider_error_response(self, exc):
        return Response(
            {"detail": str(exc)},
            status=status.HTTP_502_BAD_GATEWAY,
        )


class ContentIdeaViewSet(ProjectContentMixin, viewsets.ModelViewSet):
    serializer_class = ContentIdeaSerializer
    pagination_class = AIContentPagination
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def get_throttles(self):
        if self.action == "generate":
            return [AIGenerationThrottle()]
        return super().get_throttles()

    def get_queryset(self):
        return ContentIdea.objects.filter(
            project=self.get_project()
        ).exclude(status="archived").select_related("created_by", "generation_run")

    def perform_create(self, serializer):
        serializer.save(project=self.get_project(), created_by=self.request.user)

    def partial_update(self, request, *args, **kwargs):
        idea = self.get_object()
        if request.data.get("status") == "selected":
            select_idea(idea)
            serializer = self.get_serializer(idea)
            return Response(serializer.data)
        return super().partial_update(request, *args, **kwargs)

    @action(detail=False, methods=["post"])
    def generate(self, request, *args, **kwargs):
        serializer = IdeaGenerationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            ideas, run = generate_ideas(
                self.get_project(),
                request.user,
                serializer.validated_data["count"],
                serializer.validated_data["direction"],
            )
        except AIProviderError as exc:
            return self.provider_error_response(exc)
        return Response(
            {
                "ideas": ContentIdeaSerializer(ideas, many=True).data,
                "generation": GenerationRunSerializer(run).data,
            },
            status=status.HTTP_201_CREATED,
        )

    @action(detail=True, methods=["post"])
    def select(self, request, *args, **kwargs):
        idea = self.get_object()
        if idea.status == "archived":
            return Response(
                {"detail": "Archived ideas cannot be selected."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        select_idea(idea)
        return Response(self.get_serializer(idea).data)


class ScriptViewSet(ProjectContentMixin, viewsets.ModelViewSet):
    serializer_class = ScriptSerializer
    pagination_class = AIContentPagination
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def get_throttles(self):
        if self.action == "generate":
            return [AIGenerationThrottle()]
        return super().get_throttles()

    def get_queryset(self):
        return Script.objects.filter(project=self.get_project()).select_related(
            "created_by", "source_idea", "current_version"
        ).prefetch_related("versions")

    def get_serializer_context(self):
        context = super().get_serializer_context()
        if "project_pk" in self.kwargs:
            context["project"] = self.get_project()
        return context

    def perform_create(self, serializer):
        serializer.save(
            project=self.get_project(),
            created_by=self.request.user,
        )

    @action(detail=False, methods=["post"])
    def generate(self, request, *args, **kwargs):
        request_serializer = ScriptGenerateSerializer(data=request.data)
        request_serializer.is_valid(raise_exception=True)
        project = self.get_project()
        idea = None
        idea_id = request_serializer.validated_data.get("idea_id")
        if idea_id:
            idea = get_object_or_404(
                ContentIdea.objects.filter(project=project), pk=idea_id
            )
        script = Script.objects.create(
            project=project,
            source_idea=idea,
            created_by=request.user,
            title=(
                request_serializer.validated_data.get("title")
                or (idea.title if idea else f"{project.name} script")
            ).strip(),
        )
        try:
            version, run = generate_script_version(
                script,
                request.user,
                request_serializer.validated_data["direction"],
            )
        except AIProviderError as exc:
            script.delete()
            return self.provider_error_response(exc)
        script.refresh_from_db()
        return Response(
            {
                "script": self.get_serializer(script).data,
                "version": ScriptVersionSerializer(version).data,
                "generation": GenerationRunSerializer(run).data,
            },
            status=status.HTTP_201_CREATED,
        )

    @action(detail=True, methods=["post"])
    def approve(self, request, *args, **kwargs):
        script = self.get_object()
        version_id = request.data.get("version_id")
        version = (
            get_object_or_404(
                ScriptVersion.objects.filter(script=script), pk=version_id
            )
            if version_id
            else script.current_version
        )
        if not version:
            return Response(
                {"detail": "Generate or save a script version first."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        approve_script(script, version)
        return Response(self.get_serializer(script).data)


class ScriptVersionViewSet(ProjectContentMixin, viewsets.ModelViewSet):
    serializer_class = ScriptVersionSerializer
    pagination_class = AIContentPagination
    http_method_names = ["get", "post", "head", "options"]

    def get_throttles(self):
        if self.request.method == "POST" and self.request.data.get("mode") == "generate":
            return [AIGenerationThrottle()]
        return super().get_throttles()

    def get_script(self):
        return get_object_or_404(
            Script.objects.filter(project=self.get_project()),
            pk=self.kwargs["script_pk"],
        )

    def get_queryset(self):
        return ScriptVersion.objects.filter(
            script=self.get_script()
        ).select_related("created_by", "generation_run")

    def create(self, request, *args, **kwargs):
        request_serializer = VersionRequestSerializer(data=request.data)
        request_serializer.is_valid(raise_exception=True)
        script = self.get_script()
        mode = request_serializer.validated_data["mode"]
        try:
            if mode == "generate":
                version, run = generate_script_version(
                    script,
                    request.user,
                    request_serializer.validated_data.get("direction", ""),
                )
                result = {
                    "version": self.get_serializer(version).data,
                    "generation": GenerationRunSerializer(run).data,
                }
            else:
                content_data = request_serializer.validated_data["content"]
                version = create_manual_version(
                    script,
                    request.user,
                    content_data["content"],
                    content_data["notes"],
                )
                result = {"version": self.get_serializer(version).data}
        except AIProviderError as exc:
            return self.provider_error_response(exc)
        return Response(result, status=status.HTTP_201_CREATED)


class GenerationRunViewSet(ProjectContentMixin, viewsets.ReadOnlyModelViewSet):
    serializer_class = GenerationRunSerializer
    pagination_class = AIContentPagination

    def get_queryset(self):
        return GenerationRun.objects.filter(project=self.get_project())

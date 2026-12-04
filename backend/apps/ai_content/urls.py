from django.urls import path

from .views import (
    ContentIdeaViewSet,
    GenerationRunViewSet,
    ScriptVersionViewSet,
    ScriptViewSet,
)

idea_list = ContentIdeaViewSet.as_view({"get": "list", "post": "create"})
idea_detail = ContentIdeaViewSet.as_view(
    {"get": "retrieve", "patch": "partial_update", "delete": "destroy"}
)
idea_generate = ContentIdeaViewSet.as_view({"post": "generate"})
idea_select = ContentIdeaViewSet.as_view({"post": "select"})

script_list = ScriptViewSet.as_view({"get": "list", "post": "create"})
script_detail = ScriptViewSet.as_view(
    {"get": "retrieve", "patch": "partial_update", "delete": "destroy"}
)
script_generate = ScriptViewSet.as_view({"post": "generate"})
script_approve = ScriptViewSet.as_view({"post": "approve"})

version_list = ScriptVersionViewSet.as_view({"get": "list", "post": "create"})
version_detail = ScriptVersionViewSet.as_view({"get": "retrieve"})
run_list = GenerationRunViewSet.as_view({"get": "list"})

urlpatterns = [
    path("projects/<int:project_pk>/ideas/", idea_list, name="project-ideas"),
    path("projects/<int:project_pk>/ideas/generate/", idea_generate, name="project-ideas-generate"),
    path("projects/<int:project_pk>/ideas/<int:pk>/", idea_detail, name="project-idea-detail"),
    path("projects/<int:project_pk>/ideas/<int:pk>/select/", idea_select, name="project-idea-select"),
    path("projects/<int:project_pk>/scripts/", script_list, name="project-scripts"),
    path("projects/<int:project_pk>/scripts/generate/", script_generate, name="project-scripts-generate"),
    path("projects/<int:project_pk>/scripts/<int:pk>/", script_detail, name="project-script-detail"),
    path("projects/<int:project_pk>/scripts/<int:pk>/approve/", script_approve, name="project-script-approve"),
    path("projects/<int:project_pk>/scripts/<int:script_pk>/versions/", version_list, name="project-script-versions"),
    path("projects/<int:project_pk>/scripts/<int:script_pk>/versions/<int:pk>/", version_detail, name="project-script-version-detail"),
    path("projects/<int:project_pk>/generations/", run_list, name="project-generations"),
]

"""Application services for safe AI generation and version persistence."""

import time

from django.db import transaction
from django.db.models import Max
from django.utils import timezone

from .models import (
    ContentIdea,
    GenerationKind,
    GenerationRun,
    GenerationStatus,
    IdeaStatus,
    Script,
    ScriptStatus,
    ScriptVersion,
)
from .providers import get_provider
from .providers.base import AIProviderError
from django.conf import settings


def project_context(project):
    return {
        "name": project.name,
        "description": project.description,
        "topic": project.topic,
        "niche": project.niche,
        "target_audience": project.target_audience,
        "objective": project.content_objective,
        "platform": project.platform,
        "format": project.video_format,
        "language": project.language,
        "tone": project.tone_of_voice,
        "style": project.content_style,
        "call_to_action": project.call_to_action,
        "keywords": project.keywords,
        "duration": project.target_duration_seconds,
        "aspect_ratio": project.aspect_ratio,
        "complexity": project.complexity,
    }


def idea_context(idea):
    return {
        "title": idea.title,
        "hook": idea.hook,
        "concept": idea.concept,
        "rationale": idea.rationale,
        "keywords": idea.keywords,
    }


def _clean_keywords(value):
    if not isinstance(value, list):
        return []
    result = []
    for item in value:
        if isinstance(item, str) and item.strip() and item.strip() not in result:
            result.append(item.strip())
    return result[:20]


def _run_provider(project, user, kind, context, operation):
    provider = get_provider()
    run = GenerationRun.objects.create(
        project=project,
        requested_by=user,
        kind=kind,
        provider=provider.name,
        model=provider.model,
        prompt_version=settings.AI_PROMPT_VERSION,
        input_context=context,
    )
    started = time.monotonic()
    try:
        output = operation(provider)
        run.output = output
        run.status = GenerationStatus.SUCCEEDED
    except AIProviderError as exc:
        run.status = GenerationStatus.FAILED
        run.error_message = str(exc)
        raise
    except Exception as exc:
        run.status = GenerationStatus.FAILED
        run.error_message = "Generation failed unexpectedly."
        raise AIProviderError("Generation failed. Please try again.") from exc
    finally:
        run.latency_ms = max(1, int((time.monotonic() - started) * 1000))
        run.completed_at = timezone.now()
        run.save(
            update_fields=[
                "output",
                "status",
                "error_message",
                "latency_ms",
                "completed_at",
            ]
        )
    return run, output


def generate_ideas(project, user, count, direction=""):
    context = {
        "project": project_context(project),
        "count": count,
        "direction": direction,
    }
    def provider_operation(provider):
        generated = provider.generate_ideas(
            project_context(project), count, direction
        )
        if not isinstance(generated, list) or not generated:
            raise AIProviderError("The provider did not generate any usable ideas.")
        return generated

    run, output = _run_provider(
        project, user, GenerationKind.IDEAS, context, provider_operation
    )
    validated = []
    for item in output[:count]:
        if not isinstance(item, dict):
            raise AIProviderError("The provider returned malformed idea data.")
        title = str(item.get("title", "")).strip()
        concept = str(item.get("concept", "")).strip()
        if not title or not concept:
            raise AIProviderError("The provider returned an incomplete idea.")
        validated.append(
            {
                "title": title[:255],
                "hook": str(item.get("hook", "")).strip(),
                "concept": concept,
                "rationale": str(item.get("rationale", "")).strip(),
                "keywords": _clean_keywords(item.get("keywords")),
            }
        )
    if not validated:
        raise AIProviderError("The provider did not generate any usable ideas.")
    with transaction.atomic():
        ContentIdea.objects.filter(project=project).exclude(
            status=IdeaStatus.ARCHIVED
        ).update(status=IdeaStatus.ARCHIVED)
        ideas = [
            ContentIdea.objects.create(
                project=project,
                created_by=user,
                generation_run=run,
                **item,
            )
            for item in validated
        ]
    return ideas, run


@transaction.atomic
def select_idea(idea):
    ContentIdea.objects.filter(project=idea.project, status=IdeaStatus.SELECTED).update(
        status=IdeaStatus.SUGGESTED
    )
    idea.status = IdeaStatus.SELECTED
    idea.save(update_fields=["status", "updated_at"])
    return idea


def render_script(content):
    return "\n\n".join(
        [
            f"HOOK\n{content.get('hook', '').strip()}",
            f"SCRIPT\n{content.get('body', '').strip()}",
            f"CALL TO ACTION\n{content.get('cta', '').strip()}",
        ]
    ).strip()


@transaction.atomic
def create_manual_version(script, user, content, notes=""):
    number = (
        script.versions.aggregate(latest=Max("version_number")).get("latest") or 0
    ) + 1
    version = ScriptVersion.objects.create(
        script=script,
        created_by=user,
        version_number=number,
        content=content,
        rendered_text=render_script(content),
        notes=notes,
    )
    script.current_version = version
    script.status = ScriptStatus.REVIEWED
    script.save(update_fields=["current_version", "status", "updated_at"])
    return version


def generate_script_version(script, user, direction=""):
    project = script.project
    source = idea_context(script.source_idea) if script.source_idea else None
    context = {
        "project": project_context(project),
        "idea": source,
        "direction": direction,
    }
    def provider_operation(provider):
        generated = provider.generate_script(
            project_context(project), source, direction
        )
        if not isinstance(generated, dict):
            raise AIProviderError("The provider returned malformed script data.")
        return generated

    run, output = _run_provider(
        project, user, GenerationKind.SCRIPT, context, provider_operation
    )
    if not isinstance(output, dict):
        raise AIProviderError("The provider returned malformed script data.")
    content = {
        "hook": str(output.get("hook", "")).strip(),
        "body": str(output.get("body", "")).strip(),
        "cta": str(output.get("cta", "")).strip(),
        "notes": str(output.get("notes", "")).strip(),
    }
    if not content["hook"] or not content["body"]:
        raise AIProviderError("The provider returned an incomplete script.")
    with transaction.atomic():
        number = (
            script.versions.aggregate(latest=Max("version_number")).get("latest") or 0
        ) + 1
        version = ScriptVersion.objects.create(
            script=script,
            created_by=user,
            version_number=number,
            content=content,
            rendered_text=render_script(content),
            generation_run=run,
        )
        script.current_version = version
        script.status = ScriptStatus.GENERATED
        script.save(update_fields=["current_version", "status", "updated_at"])
    return version, run


@transaction.atomic
def approve_script(script, version):
    if version.script_id != script.id:
        raise ValueError("Version does not belong to this script.")
    Script.objects.filter(
        project=script.project, status=ScriptStatus.APPROVED
    ).exclude(pk=script.pk).update(status=ScriptStatus.REVIEWED)
    script.current_version = version
    script.status = ScriptStatus.APPROVED
    script.save(update_fields=["current_version", "status", "updated_at"])
    return script

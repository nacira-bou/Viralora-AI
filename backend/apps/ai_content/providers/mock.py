"""Deterministic, offline provider for development and validation."""


class MockAIProvider:
    name = "mock"
    model = "viralora-mock-v1"

    def generate_ideas(
        self, project_context: dict, count: int, direction: str
    ) -> list[dict]:
        topic = project_context.get("topic") or project_context.get("name") or "the topic"
        audience = project_context.get("target_audience") or "your audience"
        focus = direction.strip() or "a clear, authentic creative angle"
        ideas = []
        for index in range(count):
            ideas.append(
                {
                    "title": f"{topic[:58]} — Angle {index + 1}",
                    "hook": f"What if {audience.lower()} approached {topic.lower()} differently?",
                    "concept": (
                        f"Present {topic} through {focus}. Open with the tension, "
                        "show one concrete example, then close with a useful next step."
                    ),
                    "rationale": (
                        f"This angle connects the project objective to {audience} "
                        "without relying on a generic trend."
                    ),
                    "keywords": list(project_context.get("keywords") or [])[:5],
                }
            )
        return ideas

    def generate_script(
        self, project_context: dict, idea_context: dict | None, direction: str
    ) -> dict:
        idea = idea_context or {}
        topic = idea.get("concept") or project_context.get("topic") or project_context.get("name")
        cta = (
            project_context.get("call_to_action")
            or "Follow for the next practical idea."
        )
        duration = project_context.get("target_duration_seconds", 30)
        return {
            "hook": idea.get("hook")
            or f"Here is the simplest way to think about {topic}.",
            "body": (
                f"For {project_context.get('target_audience') or 'your audience'}, "
                f"the key is this: {topic}. {direction.strip() or 'Keep it specific, useful, and authentic.'} "
                f"Use a clear example, pace the explanation for roughly {duration} seconds, "
                "and remove anything that does not support the main idea."
            ),
            "cta": cta,
            "notes": "Mock provider output. Replace the provider through AI_PROVIDER for live generation.",
        }

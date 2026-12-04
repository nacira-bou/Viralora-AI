"""OpenAI-compatible HTTP provider using server-side credentials only."""

import json
import socket
import urllib.error
import urllib.request

from django.conf import settings

from .base import AIProviderError


class OpenAICompatibleProvider:
    name = "openai-compatible"

    def __init__(self):
        if not settings.AI_API_KEY:
            raise AIProviderError("AI provider credentials are not configured.")
        self.model = settings.AI_MODEL

    def _complete(self, instructions: str) -> dict:
        body = json.dumps(
            {
                "model": self.model,
                "temperature": 0.7,
                "messages": [
                    {
                        "role": "system",
                        "content": (
                            "You generate structured viral short-form content. "
                            "Return only valid JSON matching the requested schema."
                        ),
                    },
                    {"role": "user", "content": instructions},
                ],
            }
        ).encode("utf-8")
        request = urllib.request.Request(
            settings.AI_BASE_URL,
            data=body,
            headers={
                "Authorization": f"Bearer {settings.AI_API_KEY}",
                "Content-Type": "application/json",
                "Accept": "application/json",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(
                request, timeout=settings.AI_TIMEOUT_SECONDS
            ) as response:
                payload = json.loads(response.read().decode("utf-8"))
            content = payload["choices"][0]["message"]["content"]
            return json.loads(content)
        except socket.timeout as exc:
            raise AIProviderError("The AI provider timed out.") from exc
        except urllib.error.HTTPError as exc:
            raise AIProviderError(
                f"The AI provider rejected the request (HTTP {exc.code})."
            ) from exc
        except (urllib.error.URLError, KeyError, json.JSONDecodeError, TypeError) as exc:
            raise AIProviderError("The AI provider returned an invalid response.") from exc

    def generate_ideas(
        self, project_context: dict, count: int, direction: str
    ) -> list[dict]:
        result = self._complete(
            "Generate short-form video ideas for this project context: "
            f"{json.dumps(project_context)}. Return {count} items as JSON under an "
            "ideas key. Each item needs title, hook, concept, rationale, keywords. "
            f"Additional creative direction: {direction or 'None'}."
        )
        ideas = result.get("ideas")
        if not isinstance(ideas, list):
            raise AIProviderError("The provider did not return an idea list.")
        return ideas

    def generate_script(
        self, project_context: dict, idea_context: dict | None, direction: str
    ) -> dict:
        result = self._complete(
            "Generate a structured short-form script from this context: "
            f"{json.dumps(project_context)} and idea {json.dumps(idea_context or {})}. "
            "Return JSON with hook, body, cta, notes keys. "
            f"Additional direction: {direction or 'None'}."
        )
        return result

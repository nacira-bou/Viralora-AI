"""Provider contract and normalized provider errors."""

from typing import Protocol


class AIProviderError(Exception):
    """Safe error raised when an AI provider cannot complete a request."""


class AIProvider(Protocol):
    name: str
    model: str

    def generate_ideas(
        self, project_context: dict, count: int, direction: str
    ) -> list[dict]:
        ...

    def generate_script(
        self, project_context: dict, idea_context: dict | None, direction: str
    ) -> dict:
        ...

from django.conf import settings

from .base import AIProviderError
from .mock import MockAIProvider
from .openai_compatible import OpenAICompatibleProvider


def get_provider():
    name = settings.AI_PROVIDER.strip().lower()
    if name == "mock":
        return MockAIProvider()
    if name == "openai-compatible":
        return OpenAICompatibleProvider()
    raise AIProviderError(f"Unknown AI provider '{name}'.")

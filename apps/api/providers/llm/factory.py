from config import settings
from providers.llm.base import LLMProvider
from providers.llm.ollama import OllamaProvider
from providers.llm.mock import MockProvider


def get_llm_provider() -> LLMProvider:
    """Factory function to get active LLM provider based on settings."""
    if settings.LLM_PROVIDER == "mock":
        return MockProvider()
    return OllamaProvider(base_url=settings.OLLAMA_BASE_URL, model=settings.OLLAMA_MODEL)

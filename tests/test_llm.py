import sys
from pathlib import Path
import pytest

api_path = Path(__file__).resolve().parent.parent / "apps" / "api"
sys.path.insert(0, str(api_path))

from providers.llm.mock import MockProvider
from providers.llm.ollama import OllamaProvider


@pytest.mark.asyncio
async def test_mock_llm_provider():
    provider = MockProvider(model_name="test-mock")
    health = await provider.check_health()
    assert health["available"] is True
    assert health["provider"] == "mock"

    res = await provider.generate(prompt="Hello Arya OS")
    assert res.available is True
    assert "Hello Arya OS" in res.text
    assert res.provider == "mock"


@pytest.mark.asyncio
async def test_ollama_provider_unreachable_handling():
    # Test graceful response when pointing to an invalid Ollama port
    provider = OllamaProvider(base_url="http://localhost:99999", model="llama3.2")
    health = await provider.check_health()
    assert health["available"] is False
    assert health["error"] is not None

    res = await provider.generate(prompt="Test prompt")
    assert res.available is False
    assert res.error is not None

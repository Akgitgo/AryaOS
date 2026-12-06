import time
from typing import Optional
from providers.llm.base import LLMProvider, LLMResponse


class MockProvider(LLMProvider):
    def __init__(self, model_name: str = "mock-arya-model"):
        self.model_name = model_name

    async def check_health(self) -> dict:
        return {
            "provider": "mock",
            "available": True,
            "configured_model": self.model_name,
            "available_models": [self.model_name],
            "error": None
        }

    async def generate(self, prompt: str, system_prompt: Optional[str] = None) -> LLMResponse:
        start_time = time.time()
        reply_text = f"[Mock LLM Response] Received prompt: '{prompt}'. System active and operating."
        latency = round((time.time() - start_time) * 1000, 2)
        return LLMResponse(
            text=reply_text,
            model=self.model_name,
            provider="mock",
            available=True,
            latency_ms=latency
        )

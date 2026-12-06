import time
import httpx
from typing import Optional
from providers.llm.base import LLMProvider, LLMResponse


class OllamaProvider(LLMProvider):
    def __init__(self, base_url: str = "http://localhost:11434", model: str = "llama3.2"):
        self.base_url = base_url.rstrip("/")
        self.model = model

    async def check_health(self) -> dict:
        url = f"{self.base_url}/api/tags"
        try:
            async with httpx.AsyncClient(timeout=3.0) as client:
                res = await client.get(url)
                if res.status_code == 200:
                    models_data = res.json().get("models", [])
                    available_models = [m.get("name") for m in models_data]
                    return {
                        "provider": "ollama",
                        "available": True,
                        "base_url": self.base_url,
                        "configured_model": self.model,
                        "available_models": available_models,
                        "error": None
                    }
                else:
                    return {
                        "provider": "ollama",
                        "available": False,
                        "base_url": self.base_url,
                        "configured_model": self.model,
                        "available_models": [],
                        "error": f"Ollama HTTP {res.status_code}"
                    }
        except Exception as e:
            return {
                "provider": "ollama",
                "available": False,
                "base_url": self.base_url,
                "configured_model": self.model,
                "available_models": [],
                "error": f"Ollama unavailable at {self.base_url} ({str(e)})"
            }

    async def generate(self, prompt: str, system_prompt: Optional[str] = None) -> LLMResponse:
        url = f"{self.base_url}/api/generate"
        payload = {
            "model": self.model,
            "prompt": prompt,
            "stream": False
        }
        if system_prompt:
            payload["system"] = system_prompt

        start_time = time.time()
        try:
            async with httpx.AsyncClient(timeout=120.0) as client:
                res = await client.post(url, json=payload)
                latency = round((time.time() - start_time) * 1000, 2)
                if res.status_code == 200:
                    data = res.json()
                    return LLMResponse(
                        text=data.get("response", ""),
                        model=data.get("model", self.model),
                        provider="ollama",
                        available=True,
                        latency_ms=latency
                    )
                else:
                    return LLMResponse(
                        text="",
                        model=self.model,
                        provider="ollama",
                        available=False,
                        error=f"Ollama returned status {res.status_code}: {res.text}",
                        latency_ms=latency
                    )
        except Exception as e:
            latency = round((time.time() - start_time) * 1000, 2)
            return LLMResponse(
                text="",
                model=self.model,
                provider="ollama",
                available=False,
                error=f"Ollama connection error: {str(e)}",
                latency_ms=latency
            )

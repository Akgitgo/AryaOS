from abc import ABC, abstractmethod
from pydantic import BaseModel
from typing import Optional


class LLMResponse(BaseModel):
    text: str
    model: str
    provider: str
    available: bool = True
    error: Optional[str] = None
    latency_ms: Optional[float] = None


class LLMProvider(ABC):
    @abstractmethod
    async def generate(self, prompt: str, system_prompt: Optional[str] = None) -> LLMResponse:
        """Generate response text from a given prompt."""
        pass

    @abstractmethod
    async def check_health(self) -> dict:
        """Check status and availability of the LLM service."""
        pass

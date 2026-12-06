from typing import Optional
from fastapi import APIRouter
from pydantic import BaseModel, Field

from providers.llm.base import LLMResponse
from providers.llm.factory import get_llm_provider

router = APIRouter(prefix="/api/ai", tags=["AI"])


class PromptRequest(BaseModel):
    prompt: str = Field(..., min_length=1)
    system_prompt: Optional[str] = None


@router.post("/prompt", response_model=LLMResponse)
async def process_prompt(request: PromptRequest):
    provider = get_llm_provider()
    response = await provider.generate(
        prompt=request.prompt,
        system_prompt=request.system_prompt
    )
    return response


@router.get("/status")
async def get_ai_status():
    provider = get_llm_provider()
    health = await provider.check_health()
    return health

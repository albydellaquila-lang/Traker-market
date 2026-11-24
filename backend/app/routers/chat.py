from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field

from app.services import chat, chat_context, rate_limit

router = APIRouter(prefix="/api/chat", tags=["chat"])


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=1000)
    symbol: str | None = None
    basket: list[str] = Field(default_factory=list)


@router.post("")
async def send_message(body: ChatRequest, request: Request):
    if not chat.is_configured():
        return {
            "configured": False,
            "message": "ANTHROPIC_API_KEY non configurata: crea una chiave su "
            "console.anthropic.com e aggiungila al file .env del backend.",
            "reply": None,
            "remainingToday": None,
        }

    client_id = request.client.host if request.client else "unknown"
    allowed, remaining = rate_limit.check_and_increment(client_id)
    if not allowed:
        raise HTTPException(
            status_code=429,
            detail=f"Limite giornaliero di {rate_limit.MAX_MESSAGES_PER_DAY} messaggi raggiunto. "
            "Riprova domani (demo pubblica a costo protetto).",
        )

    context = await chat_context.build_context(body.symbol, body.basket)
    reply = await chat.ask(body.message, context)

    return {
        "configured": True,
        "message": None,
        "reply": reply,
        "remainingToday": remaining,
    }

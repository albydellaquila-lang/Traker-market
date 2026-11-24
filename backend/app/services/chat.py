import anthropic

from app.config import settings

MODEL = "claude-haiku-5-5"
MAX_TOKENS = 800

SYSTEM_PROMPT = """Sei l'assistente di una dashboard educativa di mercato e macroeconomia.
Rispondi SOLO usando i dati live forniti nel contesto sotto - se un'informazione
non è nel contesto, dillo chiaramente invece di inventarla.
Non sei un consulente finanziario abilitato: non dare consigli di investimento
personalizzati, limitati a spiegare e contestualizzare i dati.
Rispondi in italiano, in modo conciso (massimo 4-5 frasi a meno che l'utente
chieda esplicitamente più dettaglio)."""


def is_configured() -> bool:
    return bool(settings.anthropic_api_key)


async def ask(message: str, context: str) -> str:
    client = anthropic.AsyncAnthropic(api_key=settings.anthropic_api_key)

    user_content = f"CONTESTO DATI LIVE:\n{context}\n\nDOMANDA DELL'UTENTE: {message}"

    try:
        response = await client.messages.create(
            model=MODEL,
            max_tokens=MAX_TOKENS,
            output_config={"effort": "low"},
            system=SYSTEM_PROMPT,
            messages=[{"role": "user", "content": user_content}],
        )
    except anthropic.AuthenticationError:
        return "Chiave Anthropic non valida: controlla ANTHROPIC_API_KEY nel file .env del backend."
    except anthropic.RateLimitError:
        return "Troppe richieste in questo momento. Riprova tra qualche secondo."
    except anthropic.APIStatusError as e:
        return f"Errore dall'API Anthropic ({e.status_code}). Riprova più tardi."
    except anthropic.APIConnectionError:
        return "Errore di rete nel contattare l'API Anthropic. Riprova più tardi."

    if response.stop_reason == "refusal":
        return "Non posso rispondere a questa richiesta."

    for block in response.content:
        if block.type == "text":
            return block.text

    return "Nessuna risposta generata."

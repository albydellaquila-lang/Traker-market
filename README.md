# AI Market & Macro Intelligence Tracker

Dashboard educativa che unisce dati di mercato live, contesto macroeconomico e (nelle fasi successive) sentiment analysis, forecasting e un assistente conversazionale basato su AI. Progetto di portfolio costruito per mostrare l'intersezione tra competenze economico-finanziarie e competenze AI applicate.

**Non è uno strumento di consulenza finanziaria.** I dati sono reali ma il progetto ha finalità didattiche e dimostrative.

## Stato del progetto

- [x] Fase 0 — Scaffold (backend FastAPI, frontend Next.js)
- [x] Fase 1 — Dashboard di mercato live (paniere configurabile, prezzi e storico via yfinance, contesto macro via FRED)
- [x] Fase 2 — News & sentiment analysis (FinBERT su news Finnhub, con fallback se la chiave non è configurata)
- [ ] Fase 3 — Forecasting/trend ML
- [ ] Fase 4 — Assistente conversazionale RAG (Claude API)
- [ ] Fase 5 — Polish & deploy

## Architettura

- `backend/` — FastAPI (Python). Ingestion dati di mercato (`yfinance`), indicatori macro (FRED API), news aziendali (Finnhub) con sentiment scoring via FinBERT (`transformers`, locale, nessuna API key aggiuntiva).
- `frontend/` — Next.js (TypeScript, Tailwind). Dashboard con selezione paniere, grafici prezzi, pannello macro, pannello sentiment news.

> Nota tecnica: il progetto usa Python 3.14. Per il pacchetto `transformers`/FinBERT è necessario `tokenizers>=0.23` (versioni precedenti non hanno wheel precompilate per 3.14 e falliscono in build da source).

## Avvio in locale

### Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # poi aggiungi FRED_API_KEY e FINNHUB_API_KEY (entrambe facoltative: senza, i relativi pannelli mostrano solo un messaggio)
uvicorn app.main:app --port 8000 --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

L'app sarà su http://localhost:3000, l'API su http://localhost:8000.

## API key necessarie

| Variabile | Dove registrarla | Richiesta per |
|---|---|---|
| `FRED_API_KEY` | https://fred.stlouisfed.org/docs/api/api_key.html (gratis) | Pannello macro (Fase 1) |
| `FINNHUB_API_KEY` | https://finnhub.io (gratis) | News & sentiment (Fase 2) |
| `ANTHROPIC_API_KEY` | https://console.anthropic.com | Assistente RAG (Fase 4) |

Senza `FRED_API_KEY` il resto della dashboard funziona comunque: il pannello macro mostra solo un messaggio esplicativo.

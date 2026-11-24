# AI Market & Macro Intelligence Tracker

Dashboard educativa che unisce dati di mercato live, contesto macroeconomico e (nelle fasi successive) sentiment analysis, forecasting e un assistente conversazionale basato su AI. Progetto di portfolio costruito per mostrare l'intersezione tra competenze economico-finanziarie e competenze AI applicate.

**Non è uno strumento di consulenza finanziaria.** I dati sono reali ma il progetto ha finalità didattiche e dimostrative.

## Stato del progetto

- [x] Fase 0 — Scaffold (backend FastAPI, frontend Next.js)
- [x] Fase 1 — Dashboard di mercato live (paniere configurabile, prezzi e storico via yfinance, contesto macro via FRED)
- [x] Fase 2 — News & sentiment analysis (FinBERT su news Finnhub, con fallback se la chiave non è configurata)
- [x] Fase 3 — Forecasting/trend ML (ETS su dati reali, con backtest onesto vs baseline naive)
- [x] Fase 4 — Assistente conversazionale grounded su dati live (Claude Haiku 5.5, con rate limiting)
- [ ] Fase 5 — Polish & deploy

## Architettura

- `backend/` — FastAPI (Python). Ingestion dati di mercato (`yfinance`), indicatori macro (FRED API), news aziendali (Finnhub) con sentiment scoring via FinBERT (`transformers`, locale), forecasting statistico via `statsmodels` (ETS), assistente chat via Claude API (`anthropic`).
- `frontend/` — Next.js (TypeScript, Tailwind). Dashboard con selezione paniere, grafici prezzi, pannello macro, pannello sentiment news, pannello previsione con backtest, chat assistente.

> Nota tecnica: il progetto usa Python 3.14. Per `transformers`/FinBERT serve `tokenizers>=0.23` e per `statsmodels` serve `scipy>=1.18` (versioni precedenti non hanno wheel precompilate per 3.14 e falliscono in build da source).

### Come funziona la previsione (Fase 3)

Il modello (ETS — Holt con trend additivo smorzato) è allenato su 2 anni di prezzi reali (`yfinance`) e **ricalcolato ogni giorno** sui dati più recenti disponibili (cache per `(simbolo, giorno)`, non su previsioni stantie). Per onestà metodologica, ogni previsione è accompagnata da un **backtest walk-forward** sugli ultimi 30 giorni: il modello viene confrontato con una baseline naive ("nessuna variazione") su errore medio (MAPE) e accuratezza direzionale (vs 50% = lancio di una moneta). Nei test empirici il modello raramente batte la baseline in modo significativo — risultato atteso e onesto, non un bug: i prezzi azionari a breve termine si comportano in modo vicino a un random walk, e il backtest lo rende visibile invece di nasconderlo dietro una previsione che sembra più sicura di quanto sia.

### Come funziona l'assistente (Fase 4)

L'endpoint `/api/chat` **non usa un vector store/RAG classico**: il "corpus" (poche quote, ~20 titoli di news, qualche serie macro) è piccolo abbastanza da passarlo per intero come contesto testuale ad ogni richiesta — più semplice, più economico e senza i problemi di qualità del retrieval su un corpus così piccolo. Il modello (Claude Haiku 5.5, scelto per costo quasi nullo) riceve un'istruzione esplicita di rispondere solo in base al contesto fornito e di dichiarare quando un dato non è disponibile, invece di inventarlo.

**Protezione costi per la demo pubblica:** la chiave Anthropic è quella del proprietario del progetto (non "bring your own key"), quindi è protetta da un **rate limit di 20 messaggi/IP/giorno** (in-memory, si resetta al riavvio del backend — sufficiente per una demo a istanza singola) e andrebbe accompagnata, prima di un deploy pubblico, da un **tetto di spesa mensile impostato su console.anthropic.com**.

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

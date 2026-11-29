# AI Market & Macro Intelligence Tracker

Dashboard di mercato con dati live, sentiment analysis su news reali, forecasting statistico con backtest onesto e un assistente conversazionale basato su Claude — costruita per dimostrare l'intersezione tra competenze economico-finanziarie e AI applicata.

**Non è uno strumento di consulenza finanziaria.** I dati sono reali ma il progetto ha finalità didattiche e dimostrative.

![Dashboard screenshot](docs/screenshot-dashboard.jpg)

## Perché questo progetto

La maggior parte dei progetti "AI + finanza" che si vedono in giro sono demo giocattolo: dati finti, previsioni che sembrano più sicure di quanto siano, o un chatbot che inventa numeri con sicurezza. Questo progetto nasce per fare il contrario, su tre fronti specifici:

- **Dati reali, non mock** — prezzi live (yfinance), news reali (Finnhub), indicatori macro reali (FRED).
- **Onestà metodologica sul forecasting** — ogni previsione è accompagnata dal suo backtest storico contro una baseline naive, così si vede *quanto* il modello è davvero affidabile invece di prendere per buona una previsione che sembra precisa.
- **Un assistente che non inventa** — l'AI risponde solo sui dati effettivamente mostrati in dashboard, e lo dice chiaramente quando un'informazione non è disponibile invece di riempire il vuoto con un'allucinazione.

## Cosa include

- Dashboard di mercato live con paniere configurabile per settore o singolo titolo (ricerca per nome società o ticker)
- Pattern "anteprima in dashboard + pagina di dettaglio": grandi investitori, sentiment, previsione e contesto macro mostrano un riepilogo compatto in home, con un link "Vedi tutto →" verso l'approfondimento completo (`/stock/[symbol]` o `/macro`)
- Contesto macroeconomico globale: 27 indicatori su Stati Uniti, Eurozona, Regno Unito e Giappone, organizzati per regione con tab di navigazione (non un unico scroll infinito), ciascuno con storico e grafico ad area — con alcune serie internazionali deliberatamente escluse perché FRED le aggiorna solo a 1-3 anni fa
- Sentiment analysis su news finanziarie reali (FinBERT), con diversificazione delle fonti
- Previsione di prezzo a 5 giorni (ETS) con intervallo di confidenza e backtest walk-forward trasparente
- Grandi investitori: principali holder istituzionali (13F) e transazioni recenti di insider/dirigenti
- Assistente conversazionale (Claude Haiku 5.5) grounded sui dati live della dashboard

## Stato del progetto

- [x] Fase 0 — Scaffold (backend FastAPI, frontend Next.js)
- [x] Fase 1 — Dashboard di mercato live (paniere configurabile, prezzi e storico via yfinance, contesto macro via FRED)
- [x] Fase 2 — News & sentiment analysis (FinBERT su news Finnhub, con fallback se la chiave non è configurata)
- [x] Fase 3 — Forecasting/trend ML (ETS su dati reali, con backtest onesto vs baseline naive)
- [x] Fase 4 — Assistente conversazionale grounded su dati live (Claude Haiku 5.5, con rate limiting)
- [x] Fase 5 — Polish & deploy (responsive verificato; deploy in corso)

## Architettura

- `backend/` — FastAPI (Python). Ingestion dati di mercato (`yfinance`), indicatori macro (FRED API), news aziendali (Finnhub) con sentiment scoring via FinBERT (`transformers`, locale), forecasting statistico via `statsmodels` (ETS), assistente chat via Claude API (`anthropic`).
- `frontend/` — Next.js (TypeScript, Tailwind). Dashboard responsive (desktop/tablet/mobile verificati) con selezione paniere, grafici prezzi, pannello macro, pannello sentiment news, pannello previsione con backtest, chat assistente.

> Nota tecnica: il progetto usa Python 3.14. Per `transformers`/FinBERT serve `tokenizers>=0.23` e per `statsmodels` serve `scipy>=1.18` (versioni precedenti non hanno wheel precompilate per 3.14 e falliscono in build da source).

> Nota tecnica (Next.js 16, Cache Components): le route dinamiche come `/stock/[symbol]` non possono fare `await params` direttamente nella Server Component — va avvolto in `<Suspense>` con il pattern documentato da Next.js, altrimenti la route non può essere prerenderizzata (errore silenzioso in dev, bloccante in build).

> Nota tecnica (FRED rate limit): la pagina `/macro` carica ~27 serie — senza cache, un paio di refresh ravvicinati esauriscono il rate limit della chiave gratuita FRED e la pagina va in 500. Il backend mantiene una cache in-memory di 15 minuti (ragionevole, dato che quasi tutte le serie si aggiornano al massimo una volta al giorno) e ogni serie che fallisce viene scartata singolarmente invece di far fallire l'intera risposta.

### Accessibilità dei colori nei grafici

I colori usati per distinguere "dati di mercato" (blu) da "feature AI" (magenta) e per segnalare guadagni/perdite (verde/rosso) sono stati **validati con uno script**, non scelti a occhio: la coppia blu/viola originale falliva persino per la vista normale (troppo simili), ed è stata sostituita con blu/magenta dopo verifica. La coppia verde/rosso per guadagni/perdite fallisce il test per il daltonismo rosso-verde (la confusione classica) — accettabile solo perché il segno numerico (+/-) è sempre visibile in chiaro accanto al colore, mai il colore da solo.

> Nota tecnica (Recharts): passando rapidamente da una tab all'altra nella pagina macro, i grafici potevano sparire — il clip-path dell'animazione di ingresso di Recharts restava bloccato a larghezza zero quando i componenti si rimontano velocemente. Risolto disattivando `isAnimationActive` su tutti i grafici dell'app (anche perché un grafico statico è più coerente con un prodotto finanziario "serio").

### Come funziona la previsione (Fase 3)

Il modello (ETS — Holt con trend additivo smorzato) è allenato su 2 anni di prezzi reali (`yfinance`) e **ricalcolato ogni giorno** sui dati più recenti disponibili (cache per `(simbolo, giorno)`, non su previsioni stantie). Per onestà metodologica, ogni previsione è accompagnata da un **backtest walk-forward** sugli ultimi 30 giorni: il modello viene confrontato con una baseline naive ("nessuna variazione") su errore medio (MAPE) e accuratezza direzionale (vs 50% = lancio di una moneta). Nei test empirici il modello raramente batte la baseline in modo significativo — risultato atteso e onesto, non un bug: i prezzi azionari a breve termine si comportano in modo vicino a un random walk, e il backtest lo rende visibile invece di nasconderlo dietro una previsione che sembra più sicura di quanto sia.

### Come funziona l'assistente (Fase 4)

L'endpoint `/api/chat` **non usa un vector store/RAG classico**: il "corpus" (poche quote, ~20 titoli di news, qualche serie macro) è piccolo abbastanza da passarlo per intero come contesto testuale ad ogni richiesta — più semplice, più economico e senza i problemi di qualità del retrieval su un corpus così piccolo. Il modello (Claude Haiku 5.5, scelto per costo quasi nullo) riceve un'istruzione esplicita di rispondere solo in base al contesto fornito e di dichiarare quando un dato non è disponibile, invece di inventarlo. Verificato manualmente: a una domanda sul sentiment di un titolo senza chiave Finnhub configurata, l'assistente ha dichiarato di non avere il dato invece di inventare una risposta plausibile.

**Protezione costi per la demo pubblica:** la chiave Anthropic è quella del proprietario del progetto (non "bring your own key"), quindi è protetta da un **rate limit di 20 messaggi/IP/giorno** (in-memory, si resetta al riavvio del backend — sufficiente per una demo a istanza singola) e andrebbe accompagnata, prima di un deploy pubblico, da un **tetto di spesa mensile impostato su console.anthropic.com**.

### Grandi investitori e fonti delle news: limiti onesti dei dati gratuiti

- **Holder istituzionali**: dati da depositi 13F (SEC), che per natura hanno ~45 giorni di ritardo dalla fine del trimestre — non sono "live" come i prezzi, e questo è dichiarato esplicitamente in UI invece di lasciarlo ambiguo.
- **Fonti delle news**: Finnhub (piano gratuito) restituisce per l'85-90%+ articoli Yahoo-syndicated — testate come Reuters/Bloomberg non sono disponibili nel piano gratuito. Il backend diversifica attivamente le fonti mostrate (max. articoli Yahoo per far emergere CNBC/Benzinga/SeekingAlpha quando disponibili) invece di accettare passivamente il bias di volume della fonte dominante.

## Demo live

_In corso di deploy — link in arrivo._

## Avvio in locale

### Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # poi aggiungi le chiavi API (vedi tabella sotto)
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
| `ANTHROPIC_API_KEY` | https://console.anthropic.com | Assistente chat (Fase 4) |

Senza una di queste chiavi il resto della dashboard funziona comunque: il pannello o la feature corrispondente mostra solo un messaggio esplicativo invece di rompersi.

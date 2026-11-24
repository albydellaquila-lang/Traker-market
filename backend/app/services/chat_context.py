from datetime import datetime, timezone

from app.config import settings
from app.services import forecasting, fred_client, market_data, news_client, sentiment

MAX_BASKET_FOR_CONTEXT = 15


def _format_quote_line(q: dict) -> str:
    if q["price"] is None:
        return f"- {q['symbol']}: dato non disponibile"
    change = f"{q['changePercent']:+.2f}% oggi" if q["changePercent"] is not None else "variazione n/d"
    return f"- {q['symbol']}: {q['price']} {q['currency'] or ''} ({change})"


async def build_context(symbol: str | None, basket: list[str]) -> str:
    """Assembles a plain-text snapshot of live data as grounding context for
    the chat assistant. Deliberately not a vector-store RAG pipeline: the
    corpus here (a handful of quotes, ~20 headlines, a few macro series) is
    small enough to pass directly - simpler, cheaper, and nothing is lost to
    retrieval quality on a corpus this size."""
    sections = []

    basket = basket[:MAX_BASKET_FOR_CONTEXT]
    if basket:
        quotes = market_data.get_quotes(basket)
        lines = [_format_quote_line(q) for q in quotes]
        sections.append("PREZZI LIVE DEL PANIERE DELL'UTENTE:\n" + "\n".join(lines))

    if symbol:
        symbol = symbol.upper()

        forecast = forecasting.get_forecast(symbol, horizon=5)
        if forecast.get("error"):
            sections.append(f"PREVISIONE {symbol}: {forecast['error']}")
        else:
            bt = forecast.get("backtest")
            bt_line = ""
            if bt:
                bt_line = (
                    f" Backtest: MAPE modello {bt['model']['mape']}% vs baseline "
                    f"naive {bt['naiveBaseline']['mape']}%, accuratezza direzionale "
                    f"{bt['model']['directionalAccuracyPct']}% (50% = moneta)."
                )
            points = forecast.get("forecast") or []
            target_line = ""
            if points:
                last_point = points[-1]
                target_line = (
                    f" Previsione a {forecast['horizonDays']} giorni ({last_point['date']}): "
                    f"{last_point['predicted']} (range {last_point['lower']}-{last_point['upper']})."
                )
            sections.append(
                f"PREVISIONE {symbol} (modello {forecast['model']}, aggiornata al "
                f"{forecast['asOfDate']}): ultimo prezzo {forecast['lastClose']}, "
                f"volatilità annualizzata {forecast['volatility']['annualizedPct']}%."
                + target_line
                + bt_line
            )

        if settings.finnhub_api_key:
            articles = await news_client.get_company_news(symbol, days=7)
            if articles:
                scored = sentiment.score_headlines(articles)
                timeline = sentiment.build_daily_timeline(scored)
                recent = sorted(scored, key=lambda a: a["datetime"], reverse=True)[:8]
                headline_lines = [
                    f"  - [{a['sentimentLabel']}] {a['headline']} "
                    f"({datetime.fromtimestamp(a['datetime'], tz=timezone.utc).strftime('%Y-%m-%d')})"
                    for a in recent
                ]
                sections.append(
                    f"NEWS E SENTIMENT {symbol} (ultimi 7 giorni, {len(scored)} articoli, "
                    f"FinBERT):\n" + "\n".join(headline_lines)
                )
                if timeline:
                    sections.append(
                        f"SENTIMENT MEDIO GIORNALIERO {symbol}: "
                        + ", ".join(f"{d['date']}: {d['averageSentiment']:+.2f}" for d in timeline)
                    )

    if settings.fred_api_key:
        macro = await fred_client.get_macro_snapshot()
        if macro:
            lines = [f"- {m['label']}: {m['value']} (al {m['date']})" for m in macro]
            sections.append("CONTESTO MACROECONOMICO (US, FRED):\n" + "\n".join(lines))

    if not sections:
        return "Nessun dato live disponibile al momento (nessun titolo selezionato o chiavi API non configurate)."

    return "\n\n".join(sections)

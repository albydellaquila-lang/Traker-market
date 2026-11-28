from datetime import date, timedelta

import httpx

from app.config import settings

FINNHUB_NEWS_URL = "https://finnhub.io/api/v1/company-news"

# Finnhub's free tier is 85-90%+ Yahoo-syndicated reposts, which publish far
# more frequently than minority sources (CNBC, Benzinga, SeekingAlpha) - a
# plain "most recent N" cut would starve those out before scoring even runs.
# Capping Yahoo here (not just at display time) guarantees they survive.
RAW_SOURCE_CAP = {"Yahoo": 40}
DEFAULT_RAW_CAP = 50
MAX_RAW_ARTICLES = 80


def _diversify_raw(articles: list[dict]) -> list[dict]:
    by_recency = sorted(articles, key=lambda a: a["datetime"], reverse=True)
    counts: dict[str, int] = {}
    selected = []
    for article in by_recency:
        source = article.get("source") or "Altro"
        cap = RAW_SOURCE_CAP.get(source, DEFAULT_RAW_CAP)
        if counts.get(source, 0) >= cap:
            continue
        selected.append(article)
        counts[source] = counts.get(source, 0) + 1
        if len(selected) >= MAX_RAW_ARTICLES:
            break
    return sorted(selected, key=lambda a: a["datetime"], reverse=True)


async def get_company_news(symbol: str, days: int = 7) -> list[dict]:
    if not settings.finnhub_api_key:
        return []

    to_date = date.today()
    from_date = to_date - timedelta(days=days)

    async with httpx.AsyncClient(timeout=10) as client:
        resp = await client.get(
            FINNHUB_NEWS_URL,
            params={
                "symbol": symbol,
                "from": from_date.isoformat(),
                "to": to_date.isoformat(),
                "token": settings.finnhub_api_key,
            },
        )
        resp.raise_for_status()
        articles = resp.json()

    cleaned = [
        {
            "headline": a["headline"],
            "source": a.get("source"),
            "url": a.get("url"),
            "datetime": a["datetime"],
        }
        for a in articles
        if a.get("headline")
    ]
    return _diversify_raw(cleaned)

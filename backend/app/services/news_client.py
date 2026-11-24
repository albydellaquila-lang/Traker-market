from datetime import date, timedelta

import httpx

from app.config import settings

FINNHUB_NEWS_URL = "https://finnhub.io/api/v1/company-news"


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

    return [
        {
            "headline": a["headline"],
            "source": a.get("source"),
            "url": a.get("url"),
            "datetime": a["datetime"],
        }
        for a in articles
        if a.get("headline")
    ][:50]

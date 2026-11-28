from fastapi import APIRouter, Query

from app.config import settings
from app.services import news_client, sentiment

router = APIRouter(prefix="/api/sentiment", tags=["sentiment"])


@router.get("/{symbol}")
async def symbol_sentiment(symbol: str, days: int = Query(7, ge=1, le=30)):
    if not settings.finnhub_api_key:
        return {
            "configured": False,
            "message": "FINNHUB_API_KEY non configurata: registra una chiave gratuita su finnhub.io e aggiungila al file .env del backend.",
            "symbol": symbol.upper(),
            "timeline": [],
            "articles": [],
        }

    articles = await news_client.get_company_news(symbol.upper(), days)
    scored = sentiment.score_headlines(articles)
    timeline = sentiment.build_daily_timeline(scored)
    summary = sentiment.build_summary(scored)

    return {
        "configured": True,
        "message": None,
        "symbol": symbol.upper(),
        "summary": summary,
        "timeline": timeline,
        "articles": sentiment.select_diverse_articles(scored, limit=12),
    }

from collections import defaultdict
from datetime import datetime, timezone
from functools import lru_cache

LABEL_TO_SCORE = {"positive": 1, "neutral": 0, "negative": -1}


@lru_cache(maxsize=1)
def _get_pipeline():
    from transformers import pipeline

    return pipeline("sentiment-analysis", model="ProsusAI/finbert")


def score_headlines(articles: list[dict]) -> list[dict]:
    if not articles:
        return []

    nlp = _get_pipeline()
    headlines = [a["headline"] for a in articles]
    results = nlp(headlines, truncation=True)

    scored = []
    for article, result in zip(articles, results):
        scored.append(
            {
                **article,
                "sentimentLabel": result["label"],
                "sentimentScore": round(result["score"], 4),
                "sentimentSigned": round(
                    LABEL_TO_SCORE[result["label"]] * result["score"], 4
                ),
            }
        )
    return scored


def build_daily_timeline(scored_articles: list[dict]) -> list[dict]:
    by_day: dict[str, list[float]] = defaultdict(list)
    for article in scored_articles:
        day = datetime.fromtimestamp(article["datetime"], tz=timezone.utc).strftime("%Y-%m-%d")
        by_day[day].append(article["sentimentSigned"])

    timeline = [
        {
            "date": day,
            "averageSentiment": round(sum(scores) / len(scores), 4),
            "articleCount": len(scores),
        }
        for day, scores in sorted(by_day.items())
    ]
    return timeline

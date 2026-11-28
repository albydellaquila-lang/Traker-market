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


# Finnhub's free tier skews heavily toward Yahoo-syndicated reposts (observed
# 85-90%+ of articles per ticker) - genuinely high-tier outlets like Reuters or
# Bloomberg aren't in its free feed at all, so "better sources" means surfacing
# whatever non-Yahoo sources exist rather than promising something unavailable.
SOURCE_PRIORITY = {"CNBC": 0, "SeekingAlpha": 1, "Benzinga": 2}
DEFAULT_PRIORITY = 4
MAX_PER_SOURCE = {"Yahoo": 4}
DEFAULT_MAX_PER_SOURCE = 6


def select_diverse_articles(scored_articles: list[dict], limit: int = 12) -> list[dict]:
    """Picks a source-diverse sample instead of just the most recent N, which
    would otherwise be almost entirely Yahoo given its volume advantage."""
    by_recency = sorted(scored_articles, key=lambda a: a["datetime"], reverse=True)
    by_priority = sorted(
        by_recency, key=lambda a: SOURCE_PRIORITY.get(a.get("source"), DEFAULT_PRIORITY)
    )

    selected: list[dict] = []
    counts: dict[str, int] = {}
    for article in by_priority:
        source = article.get("source") or "Altro"
        cap = MAX_PER_SOURCE.get(source, DEFAULT_MAX_PER_SOURCE)
        if counts.get(source, 0) >= cap:
            continue
        selected.append(article)
        counts[source] = counts.get(source, 0) + 1
        if len(selected) >= limit:
            break

    if len(selected) < limit:
        remaining = [a for a in by_recency if a not in selected]
        selected.extend(remaining[: limit - len(selected)])

    return sorted(selected, key=lambda a: a["datetime"], reverse=True)


def build_summary(scored_articles: list[dict]) -> dict:
    counts = {"positive": 0, "negative": 0, "neutral": 0}
    for article in scored_articles:
        counts[article["sentimentLabel"]] += 1

    total = len(scored_articles)
    average = round(sum(a["sentimentSigned"] for a in scored_articles) / total, 4) if total else 0

    if average > 0.1:
        verdict = "positivo"
    elif average < -0.1:
        verdict = "negativo"
    else:
        verdict = "misto"

    return {
        "verdict": verdict,
        "averageSentiment": average,
        "positive": counts["positive"],
        "negative": counts["negative"],
        "neutral": counts["neutral"],
        "total": total,
    }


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

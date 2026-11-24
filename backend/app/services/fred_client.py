import httpx

from app.config import settings

FRED_BASE_URL = "https://api.stlouisfed.org/fred/series/observations"

SERIES = {
    "CPIAUCSL": "Inflazione (CPI, YoY)",
    "FEDFUNDS": "Tasso Fed Funds",
    "UNRATE": "Disoccupazione (US)",
    "GDP": "PIL (US, nominale)",
}


async def get_macro_snapshot() -> list[dict]:
    if not settings.fred_api_key:
        return []

    results = []
    async with httpx.AsyncClient(timeout=10) as client:
        for series_id, label in SERIES.items():
            resp = await client.get(
                FRED_BASE_URL,
                params={
                    "series_id": series_id,
                    "api_key": settings.fred_api_key,
                    "file_type": "json",
                    "sort_order": "desc",
                    "limit": 2,
                },
            )
            resp.raise_for_status()
            observations = resp.json().get("observations", [])
            if not observations:
                continue
            latest = observations[0]
            previous = observations[1] if len(observations) > 1 else None
            results.append(
                {
                    "seriesId": series_id,
                    "label": label,
                    "date": latest["date"],
                    "value": float(latest["value"]) if latest["value"] != "." else None,
                    "previousValue": (
                        float(previous["value"])
                        if previous and previous["value"] != "."
                        else None
                    ),
                }
            )
    return results

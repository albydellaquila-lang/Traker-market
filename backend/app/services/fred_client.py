import asyncio

import httpx

from app.config import settings

FRED_BASE_URL = "https://api.stlouisfed.org/fred/series/observations"

# Preview shown on the main dashboard - kept small on purpose.
SERIES = {
    "CPIAUCSL": "Inflazione (CPI, YoY)",
    "FEDFUNDS": "Tasso Fed Funds",
    "UNRATE": "Disoccupazione (US)",
    "GDP": "PIL (US, nominale)",
}

# Full breakdown for the dedicated /macro page, grouped by theme/region.
# International series are FRED-mirrored (OECD/ECB/BoJ/ONS via FRED) rather
# than a separate API - but several "obvious" international series on FRED's
# free tier turned out to be stale by 1-3+ years (UK CPI, UK/China GDP, China
# CPI/rate, Eurozone unemployment) and are deliberately left out rather than
# shown as if current. Only series with genuinely recent observations made it in.
CATEGORIES: dict[str, dict[str, str]] = {
    "Stati Uniti - Inflazione": {
        "CPIAUCSL": "Inflazione (CPI)",
        "PCEPILFE": "Inflazione core (PCE, preferita dalla Fed)",
    },
    "Stati Uniti - Lavoro": {
        "UNRATE": "Disoccupazione",
        "PAYEMS": "Occupazione non agricola (migliaia)",
        "ICSA": "Richieste di disoccupazione (settimanali)",
    },
    "Stati Uniti - Crescita": {
        "GDP": "PIL nominale",
        "INDPRO": "Produzione industriale (indice)",
        "RSAFS": "Vendite al dettaglio",
    },
    "Stati Uniti - Tassi e obbligazioni": {
        "FEDFUNDS": "Tasso Fed Funds",
        "DGS10": "Rendimento Treasury 10 anni",
        "T10Y2Y": "Spread Treasury 10Y-2Y",
    },
    "Stati Uniti - Fiducia e moneta": {
        "UMCSENT": "Fiducia dei consumatori (Michigan)",
        "M2SL": "Offerta di moneta (M2)",
        "HOUST": "Nuovi cantieri residenziali (migliaia)",
    },
    "Eurozona": {
        "CP0000EZ19M086NEST": "Inflazione (HICP, indice)",
        "ECBDFR": "Tasso di deposito BCE",
        "CLVMEURSCAB1GQEA19": "PIL reale (milioni EUR)",
    },
    "Regno Unito": {
        "IRSTCI01GBM156N": "Tasso Bank of England",
        "LRHUTTTTGBM156S": "Disoccupazione",
    },
    "Giappone": {
        "IRSTCI01JPM156N": "Tasso Bank of Japan",
        "LRHUTTTTJPM156S": "Disoccupazione",
        "JPNRGDPEXP": "PIL reale (miliardi JPY)",
    },
    "Materie prime, valute e volatilità": {
        "DCOILWTICO": "Petrolio WTI (USD/barile)",
        "DEXUSEU": "Cambio USD/EUR",
        "DEXJPUS": "Cambio USD/JPY",
        "DEXCHUS": "Cambio USD/CNY",
        "VIXCLS": "Indice di volatilità (VIX)",
    },
}


async def _fetch_observations(client: httpx.AsyncClient, series_id: str, limit: int) -> list[dict]:
    resp = await client.get(
        FRED_BASE_URL,
        params={
            "series_id": series_id,
            "api_key": settings.fred_api_key,
            "file_type": "json",
            "sort_order": "desc",
            "limit": limit,
        },
    )
    resp.raise_for_status()
    return resp.json().get("observations", [])


def _to_float(raw: str | None) -> float | None:
    return float(raw) if raw and raw != "." else None


async def get_macro_snapshot() -> list[dict]:
    if not settings.fred_api_key:
        return []

    results = []
    async with httpx.AsyncClient(timeout=10) as client:
        for series_id, label in SERIES.items():
            observations = await _fetch_observations(client, series_id, limit=2)
            if not observations:
                continue
            latest, previous = observations[0], observations[1] if len(observations) > 1 else None
            results.append(
                {
                    "seriesId": series_id,
                    "label": label,
                    "date": latest["date"],
                    "value": _to_float(latest["value"]),
                    "previousValue": _to_float(previous["value"]) if previous else None,
                }
            )
    return results


async def get_macro_detail(history_points: int = 24) -> list[dict]:
    """Full category breakdown for the dedicated /macro page, each series with
    its latest value/change plus a short history for a trend chart."""
    if not settings.fred_api_key:
        return []

    async with httpx.AsyncClient(timeout=15) as client:
        async def fetch_one(series_id: str, label: str):
            observations = await _fetch_observations(client, series_id, limit=history_points)
            if not observations:
                return None
            latest = observations[0]
            previous = observations[1] if len(observations) > 1 else None
            history = [
                {"date": o["date"], "value": _to_float(o["value"])}
                for o in reversed(observations)
                if _to_float(o["value"]) is not None
            ]
            return {
                "seriesId": series_id,
                "label": label,
                "date": latest["date"],
                "value": _to_float(latest["value"]),
                "previousValue": _to_float(previous["value"]) if previous else None,
                "history": history,
            }

        categories = []
        for category, series_map in CATEGORIES.items():
            tasks = [fetch_one(sid, label) for sid, label in series_map.items()]
            series_results = [s for s in await asyncio.gather(*tasks) if s is not None]
            if series_results:
                categories.append({"category": category, "series": series_results})

    return categories

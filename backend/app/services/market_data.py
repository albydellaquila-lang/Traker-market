import pandas as pd
import yfinance as yf

VALID_RANGES = {"5d", "1mo", "3mo", "6mo", "1y", "5y"}


def get_quotes(tickers: list[str]) -> list[dict]:
    results = []
    for symbol in tickers:
        t = yf.Ticker(symbol)
        try:
            info = t.fast_info
            price = info.get("lastPrice")
            prev_close = info.get("previousClose")
            currency = info.get("currency")
        except Exception:
            price = None
            prev_close = None
            currency = None

        change = None
        change_percent = None
        if price is not None and prev_close:
            change = price - prev_close
            change_percent = (change / prev_close) * 100

        results.append(
            {
                "symbol": symbol,
                "price": price,
                "previousClose": prev_close,
                "change": change,
                "changePercent": change_percent,
                "currency": currency,
            }
        )
    return results


def get_history(symbol: str, range_: str = "1mo") -> list[dict]:
    if range_ not in VALID_RANGES:
        range_ = "1mo"
    t = yf.Ticker(symbol)
    hist = t.history(period=range_)
    points = []
    for date, row in hist.iterrows():
        points.append(
            {
                "date": date.strftime("%Y-%m-%d"),
                "close": round(float(row["Close"]), 2),
            }
        )
    return points


def get_overview(symbol: str) -> dict:
    t = yf.Ticker(symbol)
    try:
        info = t.fast_info
    except Exception:
        return {"symbol": symbol, "available": False}

    year_change = info.get("yearChange")
    return {
        "symbol": symbol,
        "available": True,
        "dayLow": info.get("dayLow"),
        "dayHigh": info.get("dayHigh"),
        "yearLow": info.get("yearLow"),
        "yearHigh": info.get("yearHigh"),
        "marketCap": info.get("marketCap"),
        "averageVolume": info.get("threeMonthAverageVolume"),
        "yearChangePct": round(year_change * 100, 2) if year_change is not None else None,
        "fiftyDayAverage": info.get("fiftyDayAverage"),
        "twoHundredDayAverage": info.get("twoHundredDayAverage"),
        "currency": info.get("currency"),
    }


def search_symbols(query: str, max_results: int = 6) -> list[dict]:
    """Company-name/ticker autocomplete - yfinance tickers only accept exact
    symbols (e.g. 'ORCL'), so a user typing 'Oracle' would silently get no
    data without this."""
    if not query or len(query) < 2:
        return []
    try:
        results = yf.Search(query, max_results=max_results).quotes
    except Exception:
        return []

    return [
        {
            "symbol": r.get("symbol"),
            "name": r.get("longname") or r.get("shortname"),
            "exchange": r.get("exchDisp"),
        }
        for r in results
        if r.get("quoteType") in ("EQUITY", "ETF") and r.get("symbol")
    ]


def get_ownership(symbol: str) -> dict:
    """Institutional holdings and insider transactions - the real 'big money'
    signal for a stock. Institutional data comes from 13F filings, which lag
    the actual quarter by ~45 days (unlike prices, this is not live data)."""
    t = yf.Ticker(symbol)
    try:
        major = t.major_holders
        institutional = t.institutional_holders
        insider = t.insider_transactions
    except Exception:
        return {"symbol": symbol, "available": False}

    if institutional is None or institutional.empty:
        return {"symbol": symbol, "available": False}

    def _num(value):
        return float(value) if pd.notna(value) else None

    def _date(value):
        return value.strftime("%Y-%m-%d") if pd.notna(value) else None

    top_holders = [
        {
            "holder": row.get("Holder"),
            "pctHeld": round(_num(row.get("pctHeld")) * 100, 2) if _num(row.get("pctHeld")) is not None else None,
            "shares": _num(row.get("Shares")),
            "value": _num(row.get("Value")),
            "pctChange": round(_num(row.get("pctChange")) * 100, 2) if _num(row.get("pctChange")) is not None else None,
            "dateReported": _date(row.get("Date Reported")),
        }
        for _, row in institutional.head(8).iterrows()
    ]

    transactions = []
    if insider is not None and not insider.empty:
        transactions = [
            {
                "insider": row.get("Insider"),
                "position": row.get("Position"),
                "text": row.get("Text"),
                "shares": _num(row.get("Shares")),
                "value": _num(row.get("Value")),
                "date": _date(row.get("Start Date")),
            }
            for _, row in insider.head(10).iterrows()
        ]

    institutions_pct = None
    insiders_pct = None
    if major is not None and not major.empty:
        try:
            institutions_pct = round(float(major.loc["institutionsPercentHeld", "Value"]) * 100, 2)
            insiders_pct = round(float(major.loc["insidersPercentHeld", "Value"]) * 100, 2)
        except KeyError:
            pass

    return {
        "symbol": symbol,
        "available": True,
        "institutionsPercentHeld": institutions_pct,
        "insidersPercentHeld": insiders_pct,
        "topHolders": top_holders,
        "recentInsiderTransactions": transactions,
    }


def get_close_series(symbol: str, period: str = "2y") -> pd.Series:
    """Daily close prices as a date-indexed Series, for internal numerical use
    (forecasting/backtesting) rather than the JSON-friendly get_history()."""
    t = yf.Ticker(symbol)
    hist = t.history(period=period)
    series = hist["Close"].dropna()
    series.index = pd.DatetimeIndex(series.index.date)
    return series

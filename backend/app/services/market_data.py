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


def get_close_series(symbol: str, period: str = "2y") -> pd.Series:
    """Daily close prices as a date-indexed Series, for internal numerical use
    (forecasting/backtesting) rather than the JSON-friendly get_history()."""
    t = yf.Ticker(symbol)
    hist = t.history(period=period)
    series = hist["Close"].dropna()
    series.index = pd.DatetimeIndex(series.index.date)
    return series

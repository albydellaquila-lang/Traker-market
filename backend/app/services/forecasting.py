import warnings
from functools import lru_cache

import numpy as np
import pandas as pd
from statsmodels.tools.sm_exceptions import ValueWarning
from statsmodels.tsa.exponential_smoothing.ets import ETSModel

from app.services import market_data

warnings.filterwarnings("ignore", category=ValueWarning)

TRADING_DAYS_PER_YEAR = 252
BACKTEST_WINDOW_DAYS = 30
VOLATILITY_WINDOW_DAYS = 30


def _fit_ets(train: pd.Series) -> ETSModel:
    # Use a plain integer index: trading days have gaps (weekends/holidays) that
    # confuse statsmodels' date-frequency inference for out-of-sample forecasting.
    model = ETSModel(
        train.reset_index(drop=True), error="add", trend="add", damped_trend=True, seasonal=None
    )
    return model.fit(disp=False)


def _mape(actual: np.ndarray, predicted: np.ndarray) -> float:
    return float(np.mean(np.abs((actual - predicted) / actual)) * 100)


def _directional_accuracy(prev: np.ndarray, actual: np.ndarray, predicted: np.ndarray) -> float:
    actual_direction = np.sign(actual - prev)
    predicted_direction = np.sign(predicted - prev)
    matches = actual_direction == predicted_direction
    return float(np.mean(matches) * 100)


def _run_backtest(series: pd.Series, window_days: int) -> dict:
    """Walk-forward 1-step-ahead backtest: for each of the last `window_days`
    trading days, fit on everything before it and predict just that day.
    Compares the model against a naive (no-change) baseline, honestly."""
    window_days = min(window_days, len(series) - 60)
    if window_days < 5:
        return None

    model_preds, naive_preds, actuals, prevs = [], [], [], []

    for i in range(len(series) - window_days, len(series)):
        train = series.iloc[:i]
        actual = series.iloc[i]
        prev = series.iloc[i - 1]

        try:
            fit = _fit_ets(train)
            model_pred = float(fit.forecast(1).iloc[0])
        except Exception:
            model_pred = prev  # fallback to naive if a fit fails on this slice

        model_preds.append(model_pred)
        naive_preds.append(prev)
        actuals.append(actual)
        prevs.append(prev)

    actuals_arr = np.array(actuals)
    prevs_arr = np.array(prevs)

    return {
        "windowDays": window_days,
        "model": {
            "mape": round(_mape(actuals_arr, np.array(model_preds)), 2),
            "directionalAccuracyPct": round(
                _directional_accuracy(prevs_arr, actuals_arr, np.array(model_preds)), 1
            ),
        },
        "naiveBaseline": {
            "mape": round(_mape(actuals_arr, np.array(naive_preds)), 2),
        },
    }


def _compute_volatility(series: pd.Series, window_days: int) -> dict:
    log_returns = np.log(series / series.shift(1)).dropna()
    recent = log_returns.tail(window_days)
    annualized = float(recent.std() * np.sqrt(TRADING_DAYS_PER_YEAR) * 100)
    return {"annualizedPct": round(annualized, 2), "windowDays": window_days}


def _cache_key(symbol: str, horizon: int, last_date: str) -> tuple:
    return (symbol, horizon, last_date)


@lru_cache(maxsize=64)
def _forecast_cached(symbol: str, horizon: int, last_date: str) -> dict:
    series = market_data.get_close_series(symbol, period="2y")
    if len(series) < 100:
        return {
            "configured": True,
            "error": "Storico insufficiente per una previsione affidabile.",
        }

    backtest = _run_backtest(series, BACKTEST_WINDOW_DAYS)
    volatility = _compute_volatility(series, VOLATILITY_WINDOW_DAYS)

    fit = _fit_ets(series)
    prediction = fit.get_prediction(start=len(series), end=len(series) + horizon - 1)
    summary = prediction.summary_frame(alpha=0.2)  # 80% interval: wide on purpose, markets are noisy

    last_date_ts = series.index[-1]
    forecast_points = []
    for step, (_, row) in enumerate(summary.iterrows(), start=1):
        forecast_date = last_date_ts + pd.tseries.offsets.BDay(step)
        forecast_points.append(
            {
                "date": forecast_date.strftime("%Y-%m-%d"),
                "predicted": round(float(row["mean"]), 2),
                "lower": round(float(row["pi_lower"]), 2),
                "upper": round(float(row["pi_upper"]), 2),
            }
        )

    return {
        "configured": True,
        "error": None,
        "symbol": symbol,
        "asOfDate": last_date_ts.strftime("%Y-%m-%d"),
        "lastClose": round(float(series.iloc[-1]), 2),
        "model": "ETS - Holt (trend additivo smorzato)",
        "horizonDays": horizon,
        "forecast": forecast_points,
        "volatility": volatility,
        "backtest": backtest,
    }


def get_forecast(symbol: str, horizon: int = 5) -> dict:
    series = market_data.get_close_series(symbol, period="5d")
    if series.empty:
        return {"configured": True, "error": f"Nessun dato disponibile per {symbol}."}
    last_date = series.index[-1].strftime("%Y-%m-%d")
    return _forecast_cached(symbol, horizon, last_date)

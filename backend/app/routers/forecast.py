from fastapi import APIRouter, Query

from app.services import forecasting

router = APIRouter(prefix="/api/forecast", tags=["forecast"])

DISCLAIMER = (
    "Previsione a scopo educativo basata su un modello statistico (ETS) allenato "
    "sui prezzi storici reali. Il mercato azionario non è prevedibile con "
    "certezza: le metriche di backtest mostrano l'accuratezza storica onesta "
    "del modello, non una garanzia sul futuro. Non è consulenza finanziaria."
)


@router.get("/{symbol}")
def symbol_forecast(symbol: str, horizon: int = Query(5, ge=1, le=10)):
    result = forecasting.get_forecast(symbol.upper(), horizon)
    result["disclaimer"] = DISCLAIMER
    return result

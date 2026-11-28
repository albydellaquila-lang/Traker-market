from fastapi import APIRouter, HTTPException, Query

from app.services import market_data

router = APIRouter(prefix="/api/prices", tags=["prices"])


@router.get("/quotes")
def quotes(tickers: str = Query(..., description="Comma-separated tickers, e.g. AAPL,MSFT")):
    symbols = [s.strip().upper() for s in tickers.split(",") if s.strip()]
    if not symbols:
        raise HTTPException(status_code=400, detail="No tickers provided")
    if len(symbols) > 25:
        raise HTTPException(status_code=400, detail="Too many tickers (max 25)")
    return market_data.get_quotes(symbols)


@router.get("/search")
def search(q: str = Query(..., min_length=1, description="Nome società o ticker parziale")):
    return market_data.search_symbols(q)


@router.get("/history")
def history(
    symbol: str = Query(..., description="Single ticker, e.g. AAPL"),
    range: str = Query("1mo", description="5d, 1mo, 3mo, 6mo, 1y, 5y"),
):
    return {
        "symbol": symbol.upper(),
        "range": range,
        "points": market_data.get_history(symbol.upper(), range),
    }


@router.get("/overview/{symbol}")
def overview(symbol: str):
    return market_data.get_overview(symbol.upper())


@router.get("/ownership/{symbol}")
def ownership(symbol: str):
    return market_data.get_ownership(symbol.upper())

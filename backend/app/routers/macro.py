from fastapi import APIRouter

from app.config import settings
from app.services import fred_client

router = APIRouter(prefix="/api/macro", tags=["macro"])


@router.get("/snapshot")
async def snapshot():
    if not settings.fred_api_key:
        return {
            "configured": False,
            "message": "FRED_API_KEY non configurata: registra una chiave gratuita su fred.stlouisfed.org e aggiungila al file .env del backend.",
            "indicators": [],
        }
    indicators = await fred_client.get_macro_snapshot()
    return {"configured": True, "message": None, "indicators": indicators}


@router.get("/detail")
async def detail():
    if not settings.fred_api_key:
        return {
            "configured": False,
            "message": "FRED_API_KEY non configurata: registra una chiave gratuita su fred.stlouisfed.org e aggiungila al file .env del backend.",
            "categories": [],
        }
    categories = await fred_client.get_macro_detail()
    return {"configured": True, "message": None, "categories": categories}

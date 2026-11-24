from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers import macro, prices, sentiment

app = FastAPI(title="AI Market Tracker API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.cors_origins.split(",")],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(prices.router)
app.include_router(macro.router)
app.include_router(sentiment.router)


@app.get("/health")
def health():
    return {"status": "ok"}

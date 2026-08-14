from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router
from app.api.storage_routes import router as storage_router
from app.core.config import settings
from app.services.storage import ensure_outputs_ready


@asynccontextmanager
async def lifespan(_app: FastAPI):
    ensure_outputs_ready()
    yield


app = FastAPI(
    title="ReelScribe",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)
app.include_router(storage_router)


@app.get("/health")
def health_check():
    return {"status": "ok"}

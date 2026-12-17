import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.routers import charged_scraps, mass_balance, materials, process_parameters, steel_grades


def get_cors_origins() -> list[str]:
    """Read the allowed origins from CORS_ORIGINS (comma-separated)."""
    raw = os.environ.get("CORS_ORIGINS", "http://localhost:3000")
    return [origin.strip().rstrip("/") for origin in raw.split(",") if origin.strip()]


app = FastAPI(title="eaf-model")

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_cors_origins(),
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(materials.router)
app.include_router(steel_grades.router)
app.include_router(process_parameters.router)
app.include_router(charged_scraps.router)
app.include_router(mass_balance.router)


@app.get("/health")
def health():
    return {"status": "ok"}

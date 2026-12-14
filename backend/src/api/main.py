from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.routers import charged_scraps, mass_balance, materials, process_parameters, steel_grades

app = FastAPI(title="eaf-model")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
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

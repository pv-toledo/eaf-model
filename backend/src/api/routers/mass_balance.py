from fastapi import APIRouter

from api.schemas.mass_balance import MassBalanceRequest, MassBalanceResponse
from eaf_model.domain.mass_balance import run_mass_balance

router = APIRouter(tags=["mass_balance"])


@router.post("/mass-balance", response_model=MassBalanceResponse)
def mass_balance(req: MassBalanceRequest):
    res = run_mass_balance(req.metallic_mix, req.selected_steel_grade)

    return res

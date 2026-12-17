from fastapi import APIRouter, HTTPException

from api.schemas.mass_balance import MassBalanceRequest, MassBalanceResponse
from eaf_model.domain.mass_balance import run_mass_balance

router = APIRouter(tags=["mass_balance"])


@router.post("/mass-balance", response_model=MassBalanceResponse)
def mass_balance(req: MassBalanceRequest):
    overrides = (
        req.process_parameters.model_dump(exclude_none=True) if req.process_parameters else None
    )

    try:
        return run_mass_balance(req.metallic_mix, req.selected_steel_grade, overrides)
    except (ValueError, RuntimeError) as error:
        raise HTTPException(status_code=422, detail=str(error)) from error

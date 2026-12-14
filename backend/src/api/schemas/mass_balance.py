from pydantic import BaseModel

from eaf_model.domain.eaf_charge import (
    ChargedElements,
    RefiningMasses,
)
from eaf_model.domain.slag.slag_adjustment import (
    SlagCalculation,
)
from eaf_model.domain.steel_grades import Steel
from eaf_model.domain.steel_refining.carbon import CarbonMassBalance
from eaf_model.domain.steel_refining.iron import IronMassBalance
from eaf_model.domain.steel_refining.manganese import (
    ManganeseMassBalance,
)
from eaf_model.domain.steel_refining.oxygen import OxygenMassBalance
from eaf_model.domain.steel_refining.phosphorus import (
    PhosphorusMassBalance,
)
from eaf_model.domain.steel_refining.silicon import (
    SiliconMassBalance,
)
from eaf_model.domain.steel_refining.steel_composition import (
    SteelComposition,
)


class MassBalanceResponse(BaseModel):
    initial_steel_info: ChargedElements
    refining_masses: RefiningMasses

    carbon_mass_balance: CarbonMassBalance
    manganese_mass_balance: ManganeseMassBalance
    silicon_mass_balance: SiliconMassBalance
    phosphorus_mass_balance: PhosphorusMassBalance
    iron_mass_balance: IronMassBalance
    oxygen_mass_balance: OxygenMassBalance

    slag_info: SlagCalculation
    final_steel_info: SteelComposition


class MassBalanceRequest(BaseModel):
    metallic_mix: dict[str, float]
    selected_steel_grade: Steel

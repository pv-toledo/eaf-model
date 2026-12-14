from dataclasses import dataclass
from pathlib import Path

from eaf_model.application.loaders import (
    load_default_materials,
    load_default_process_parameters,
    load_default_scrap_catalog,
)
from eaf_model.domain.eaf_charge import (
    ChargedElements,
    RefiningMasses,
    calculate_charged_elements_and_oxides,
    calculate_refining_masses,
)
from eaf_model.domain.slag.slag_adjustment import (
    SlagCalculation,
    calculate_slag_and_quicklime_additions,
)
from eaf_model.domain.steel_grades import Steel
from eaf_model.domain.steel_refining.carbon import CarbonMassBalance, calculate_carbon_mass_balance
from eaf_model.domain.steel_refining.iron import IronMassBalance, calculate_iron_mass_balance
from eaf_model.domain.steel_refining.manganese import (
    ManganeseMassBalance,
    calculate_manganese_mass_balance,
)
from eaf_model.domain.steel_refining.oxygen import OxygenMassBalance, calculate_oxygen_mass_balance
from eaf_model.domain.steel_refining.phosphorus import (
    PhosphorusMassBalance,
    calculate_phosphorus_mass_balance,
)
from eaf_model.domain.steel_refining.silicon import (
    SiliconMassBalance,
    calculate_silicon_mass_balance,
)
from eaf_model.domain.steel_refining.steel_composition import (
    SteelComposition,
    calculate_steel_composition,
)


@dataclass(frozen=True)
class MassBalanceResult:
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


@dataclass(frozen=True)
class MassBalanceInput:
    metallic_mix: dict[str, float]
    selected_steel_grade: Steel


PACKAGE_DIR = Path(__file__).resolve().parents[1]
DATA_DIR = PACKAGE_DIR / "data"


def run_mass_balance(
    metallic_mix: dict[str, float], selected_steel_grade: Steel
) -> MassBalanceResult:

    process_parameters = load_default_process_parameters(
        str(DATA_DIR / "default_process_parameters.json")
    )

    default_scrap_catalog = load_default_scrap_catalog(str(DATA_DIR / "default_scrap_catalog.json"))

    default_materials = load_default_materials(str(DATA_DIR / "default_materials_and_fluxes.json"))

    initial_steel_info = calculate_charged_elements_and_oxides(
        metallic_mix, default_scrap_catalog, process_parameters
    )

    refining_masses = calculate_refining_masses(initial_steel_info, selected_steel_grade)

    silicon_mass_balance = calculate_silicon_mass_balance(refining_masses)
    manganese_mass_balance = calculate_manganese_mass_balance(refining_masses)
    phosphorus_mass_balance = calculate_phosphorus_mass_balance(refining_masses)

    slag_info = calculate_slag_and_quicklime_additions(
        process_parameters,
        initial_steel_info,
        silicon_mass_balance,
        manganese_mass_balance,
        phosphorus_mass_balance,
        default_materials,
    )

    iron_mass_balance = calculate_iron_mass_balance(
        slag_info.slag_mass_kg, process_parameters, initial_steel_info
    )

    carbon_mass_balance = calculate_carbon_mass_balance(refining_masses, process_parameters)

    oxygen_mass_balance = calculate_oxygen_mass_balance(
        carbon_mass_balance,
        manganese_mass_balance,
        silicon_mass_balance,
        phosphorus_mass_balance,
        iron_mass_balance,
    )

    final_steel_info = calculate_steel_composition(
        initial_steel_info, refining_masses, iron_mass_balance
    )

    return MassBalanceResult(
        initial_steel_info,
        refining_masses,
        carbon_mass_balance,
        manganese_mass_balance,
        silicon_mass_balance,
        phosphorus_mass_balance,
        iron_mass_balance,
        oxygen_mass_balance,
        slag_info,
        final_steel_info,
    )

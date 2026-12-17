from dataclasses import dataclass

from eaf_model.domain.constants import _element_masses, _oxide_masses
from eaf_model.domain.eaf_charge import ChargedElements, RefiningMasses
from eaf_model.domain.process import ProcessParameters


@dataclass(frozen=True)
class IronMassBalance:
    feo_mass_kg: float
    oxygen_for_feo_formation_kg: float
    feo_formed_kg: float
    feo_reduced_kg: float
    carbon_for_feo_reduction_kg: float
    injected_carbon_kg: float
    fe_oxidized_kg: float


def calculate_iron_mass_balance(
    slag_mass_kg: float,
    process_parameters: ProcessParameters,
    eaf_charge: ChargedElements,
    refining_masses: RefiningMasses,
) -> IronMassBalance:
    fraction_of_feo_in_slag = process_parameters.slag_feo_pct / 100

    target_feo_mass_kg = slag_mass_kg * fraction_of_feo_in_slag
    charged_feo_mass_kg = eaf_charge["oxides"]["feo"] * 1000

    net_feo_mass_kg = target_feo_mass_kg - charged_feo_mass_kg

    feo_formed_kg = max(net_feo_mass_kg, 0.0)
    feo_reduced_kg = max(-net_feo_mass_kg, 0.0)

    # FeO + C -> Fe + CO
    carbon_for_feo_reduction_kg = feo_reduced_kg * _element_masses["c"] / _oxide_masses["feo"]

    bath_carbon_kg = refining_masses.c * 1000
    injected_carbon_kg = max(carbon_for_feo_reduction_kg - bath_carbon_kg, 0.0)

    oxygen_mass_for_feo_formation_kg = ((_element_masses["o"] / 1000) * net_feo_mass_kg) / (
        _oxide_masses["feo"] / 1000
    )

    fe_oxidized_kg = net_feo_mass_kg * _element_masses["fe"] / _oxide_masses["feo"]

    return IronMassBalance(
        feo_mass_kg=net_feo_mass_kg,
        oxygen_for_feo_formation_kg=oxygen_mass_for_feo_formation_kg,
        feo_formed_kg=feo_formed_kg,
        feo_reduced_kg=feo_reduced_kg,
        carbon_for_feo_reduction_kg=carbon_for_feo_reduction_kg,
        injected_carbon_kg=injected_carbon_kg,
        fe_oxidized_kg=fe_oxidized_kg,
    )

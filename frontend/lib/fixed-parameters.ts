/**
 * Process parameters that the model uses but the user can't change in this version.
 */
export const FIXED_PARAMETERS = [
    {
        id: "electrode_kg_per_t_liquid",
        label: "Electrode consumption",
        hint: "Per tonne of liquid steel",
        value: 2,
        decimals: 1,
        unit: "kg/t",
    },
    {
        id: "ch4_nm3_per_t_charge",
        label: "Natural gas (CH₄)",
        hint: "Per tonne of charge",
        value: 5,
        decimals: 0,
        unit: "Nm³/t",
    },
    {
        id: "post_combustion_pct",
        label: "CO post-combustion",
        hint: "Share of CO burned to CO₂",
        value: 20,
        decimals: 0,
        unit: "%",
    },
] as const;
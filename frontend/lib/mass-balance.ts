import type { FurnaceFlows } from "@/components/furnace-diagram";
import { requestMassBalance } from "@/lib/api/mass-balance";
import { toMassBalanceRequest } from "@/lib/api/request";
import type { MassBalanceResponse } from "@/lib/api/types";
import type { FurnaceFormValues } from "@/lib/furnace-form-schema";

const KG_PER_T = 1000;
const PERCENT = 100;

export type ReactionElement = "c" | "si" | "mn" | "p" | "fe";

export type Compound = "co" | "co2" | "sio2" | "mno" | "p2o5" | "feo";

export const SLAG_OXIDES = ["cao", "feo", "sio2", "mno", "mgo", "al2o3", "p2o5"] as const;

export type SlagOxide = (typeof SLAG_OXIDES)[number];

export type BathPct = { before: number; after: number };

export type MainKpis = {
    metallicYieldPct: number;
    oxygenUsageNm3PerT: number;
    slagKgPerT: number;
};

export type Reaction = {
    element: ReactionElement;
    oxidizedKg: number;
    chargedKg: number;
    bathPct?: BathPct;
    products: { compound: Compound; massKg: number }[];
    oxygenNm3: number;
};

export type MassBalanceDetails = {
    kpis: MainKpis;
    reactions: Reaction[];
    sulfurBathPct: BathPct;
    totalOxygenNm3: number;
    slagOxidesPct: { oxide: SlagOxide; pct: number }[];
};

export type MassBalanceResult = {
    flows: FurnaceFlows;
    details: MassBalanceDetails;
};

function massOf(masses: Record<string, number>, name: string) {
    const mass = masses[name];
    if (mass === undefined) throw new Error(`The response has no mass for "${name}".`);
    return mass;
}

function toFlows(chargeT: number, response: MassBalanceResponse): FurnaceFlows {
    const {
        initial_steel_info,
        slag_info,
        oxygen_mass_balance,
        iron_mass_balance,
        final_steel_info,
    } = response;

    return {
        scrap: chargeT,
        lime: (slag_info.calcitic_quicklime_kg + slag_info.dolomitic_quicklime_kg) / KG_PER_T,
        oxygen: oxygen_mass_balance.oxygen_mass_for_refining_kg / KG_PER_T,
        carbon: iron_mass_balance.injected_carbon_kg / KG_PER_T + initial_steel_info.electrode_carbon_t,
        steel: final_steel_info.steel_mass_t,
        slag: slag_info.slag_mass_kg / KG_PER_T,
    };
}

function bathPctOf(element: "c" | "si" | "mn" | "p" | "s", response: MassBalanceResponse) {
    const { initial_steel_info, final_steel_info } = response;

    return {
        before:
            (massOf(initial_steel_info.elements, element) / initial_steel_info.liquid_steel_t) * PERCENT,
        after: (massOf(final_steel_info.elements_t, element) / final_steel_info.steel_mass_t) * PERCENT,
    };
}

function toReactions(response: MassBalanceResponse): Reaction[] {
    const {
        initial_steel_info,
        refining_masses,
        carbon_mass_balance,
        silicon_mass_balance,
        manganese_mass_balance,
        phosphorus_mass_balance,
        iron_mass_balance,
        oxygen_mass_balance,
    } = response;

    const chargedKg = (element: ReactionElement) =>
        massOf(initial_steel_info.elements, element) * KG_PER_T;

    return [
        {
            element: "c",
            oxidizedKg: refining_masses.c * KG_PER_T,
            chargedKg: chargedKg("c"),
            bathPct: bathPctOf("c", response),
            products: [
                { compound: "co", massKg: carbon_mass_balance.co_mass_kg },
                { compound: "co2", massKg: carbon_mass_balance.co2_mass_kg },
            ],
            oxygenNm3: oxygen_mass_balance.o2_volume_for_carbon_nm3,
        },
        {
            element: "si",
            oxidizedKg: refining_masses.si * KG_PER_T,
            chargedKg: chargedKg("si"),
            bathPct: bathPctOf("si", response),
            products: [{ compound: "sio2", massKg: silicon_mass_balance.sio2_mass_kg }],
            oxygenNm3: oxygen_mass_balance.o2_volume_for_silicon_nm3,
        },
        {
            element: "mn",
            oxidizedKg: refining_masses.mn * KG_PER_T,
            chargedKg: chargedKg("mn"),
            bathPct: bathPctOf("mn", response),
            products: [{ compound: "mno", massKg: manganese_mass_balance.mno_mass_kg }],
            oxygenNm3: oxygen_mass_balance.o2_volume_for_manganese_nm3,
        },
        {
            element: "p",
            oxidizedKg: refining_masses.p * KG_PER_T,
            chargedKg: chargedKg("p"),
            bathPct: bathPctOf("p", response),
            products: [{ compound: "p2o5", massKg: phosphorus_mass_balance.p2o5_mass_kg }],
            oxygenNm3: oxygen_mass_balance.o2_volume_for_phosphorus_nm3,
        },
        {
            element: "fe",
            oxidizedKg: iron_mass_balance.fe_oxidized_kg,
            chargedKg: chargedKg("fe"),
            products: [{ compound: "feo", massKg: iron_mass_balance.feo_mass_kg }],
            oxygenNm3: oxygen_mass_balance.o2_volume_for_iron_nm3,
        },
    ];
}

function toDetails(chargeT: number, response: MassBalanceResponse): MassBalanceDetails {
    const { slag_info, oxygen_mass_balance, final_steel_info } = response;
    const steelT = final_steel_info.steel_mass_t;

    return {
        kpis: {
            metallicYieldPct: (steelT / chargeT) * PERCENT,
            oxygenUsageNm3PerT: oxygen_mass_balance.o2_volume_for_refining_nm3 / steelT,
            slagKgPerT: slag_info.slag_mass_kg / steelT,
        },
        reactions: toReactions(response),
        sulfurBathPct: bathPctOf("s", response),
        totalOxygenNm3: oxygen_mass_balance.o2_volume_for_refining_nm3,
        slagOxidesPct: SLAG_OXIDES.map((oxide) => ({
            oxide,
            pct: (massOf(slag_info.oxides_kg, oxide) / slag_info.slag_mass_kg) * PERCENT,
        })),
    };
}

export async function calculateMassBalance(values: FurnaceFormValues): Promise<MassBalanceResult> {
    const request = toMassBalanceRequest(values);
    const response = await requestMassBalance(request);
    const chargeT = Object.values(request.metallic_mix).reduce((sum, mass) => sum + mass, 0);

    return { flows: toFlows(chargeT, response), details: toDetails(chargeT, response) };
}
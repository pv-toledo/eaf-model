import type { FurnaceFlows } from "@/components/furnace-diagram";
import { toMassBalanceRequest } from "@/lib/api/request";
import type { MassBalanceResponse } from "@/lib/api/types";
import type { FurnaceFormValues } from "@/lib/furnace-form-schema";
import { requestMassBalance } from "./api/mass-balance";

const KG_PER_T = 1000;

/** Picks the flows the diagram draws, in tonnes. The API reports several masses in kg. */
function toFlows(chargeT: number, response: MassBalanceResponse): FurnaceFlows {
    const { slag_info, oxygen_mass_balance, iron_mass_balance, final_steel_info } = response;

    return {
        scrap: chargeT,
        lime: (slag_info.calcitic_quicklime_kg + slag_info.dolomitic_quicklime_kg) / KG_PER_T,
        oxygen: oxygen_mass_balance.oxygen_mass_for_refining_kg / KG_PER_T,
        carbon: iron_mass_balance.injected_carbon_kg / KG_PER_T,
        steel: final_steel_info.steel_mass_t,
        slag: slag_info.slag_mass_kg / KG_PER_T,
    };
}

export async function calculateMassBalance(values: FurnaceFormValues): Promise<FurnaceFlows> {
    const request = toMassBalanceRequest(values);
    const response = await requestMassBalance(request);
    const chargeT = Object.values(request.metallic_mix).reduce((sum, mass) => sum + mass, 0);

    return toFlows(chargeT, response);
}
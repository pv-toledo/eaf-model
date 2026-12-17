import { z } from "zod";

import { apiFetch } from "@/lib/api/client";
import type { MassBalanceRequest, MassBalanceResponse } from "@/lib/api/types";

const massByName = z.record(z.string(), z.number());

const massBalanceResponseSchema: z.ZodType<MassBalanceResponse> = z.object({
    initial_steel_info: z.object({
        elements: massByName,
        oxides: massByName,
        liquid_steel_t: z.number(),
        electrode_carbon_t: z.number(),
    }),
    refining_masses: z.object({
        c: z.number(),
        si: z.number(),
        mn: z.number(),
        p: z.number(),
        s: z.number(),
    }),
    carbon_mass_balance: z.object({
        co_mass_kg: z.number(),
        co2_mass_kg: z.number(),
        oxygen_for_co_formation_kg: z.number(),
        oxygen_for_co2_formation_kg: z.number(),
        total_oxygen_for_carbon_adjustment: z.number(),
    }),
    manganese_mass_balance: z.object({
        mno_mass_kg: z.number(),
        oxygen_for_mno_formation_kg: z.number(),
    }),
    silicon_mass_balance: z.object({
        sio2_mass_kg: z.number(),
        oxygen_for_sio2_formation_kg: z.number(),
    }),
    phosphorus_mass_balance: z.object({
        p2o5_mass_kg: z.number(),
        oxygen_for_p2o5_formation_kg: z.number(),
    }),
    iron_mass_balance: z.object({
        feo_mass_kg: z.number(),
        oxygen_for_feo_formation_kg: z.number(),
        feo_formed_kg: z.number(),
        feo_reduced_kg: z.number(),
        carbon_for_feo_reduction_kg: z.number(),
        injected_carbon_kg: z.number(),
        fe_oxidized_kg: z.number(),
    }),
    oxygen_mass_balance: z.object({
        oxygen_mass_for_refining_kg: z.number(),
        o2_volume_for_refining_nm3: z.number(),
        o2_volume_for_carbon_nm3: z.number(),
        o2_volume_for_silicon_nm3: z.number(),
        o2_volume_for_manganese_nm3: z.number(),
        o2_volume_for_phosphorus_nm3: z.number(),
        o2_volume_for_iron_nm3: z.number(),
    }),
    slag_info: z.object({
        calcitic_quicklime_kg: z.number(),
        dolomitic_quicklime_kg: z.number(),
        slag_mass_kg: z.number(),
        oxides_kg: massByName,
        quicklime_loss_on_ignition_kg: z.number(),
    }),
    final_steel_info: z.object({
        steel_mass_t: z.number(),
        elements_t: massByName,
    }),
});

export function requestMassBalance(body: MassBalanceRequest) {
    return apiFetch("/mass-balance", {
        method: "POST",
        body,
        schema: massBalanceResponseSchema,
    });
}
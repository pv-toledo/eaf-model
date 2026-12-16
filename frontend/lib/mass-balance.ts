import { z } from "zod";

import type { FurnaceFlows } from "@/components/furnace-diagram";
import { apiFetch } from "@/lib/api/client";
import type { FurnaceFormValues } from "@/lib/furnace-form-schema";

// Illustrative: mirror the response model of the real endpoint here
const massBalanceResponse = z.object({
    scrap_t: z.number(),
    lime_t: z.number(),
    oxygen_t: z.number(),
    carbon_t: z.number(),
    steel_t: z.number(),
    slag_t: z.number(),
});

export async function calculateMassBalance(values: FurnaceFormValues): Promise<FurnaceFlows> {
    // The form field names are the API field names, so the values go out as they are
    const r = await apiFetch("/mass-balance", {
        method: "POST",
        body: values,
        schema: massBalanceResponse,
    });

    return {
        scrap: r.scrap_t,
        lime: r.lime_t,
        oxygen: r.oxygen_t,
        carbon: r.carbon_t,
        steel: r.steel_t,
        slag: r.slag_t,
    };
}
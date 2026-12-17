import { z } from "zod";

/** Step of the +/- buttons on each material, in percentage points. */
export const MIX_STEP = 5;

export const SCRAPS = [
    { id: "pig_iron", label: "Pig iron", default: 35 },
    { id: "shredded", label: "Shredded scrap", default: 25 },
    { id: "recovered_scrap", label: "Recovered scrap", default: 0 },
    { id: "automotive_stamping_bundles", label: "Automotive stamping bundles", default: 10 },
    { id: "commercial_scrap", label: "Commercial scrap", default: 5 },
    { id: "heavy_melt_scrap_1", label: "Heavy melting scrap 1", default: 15 },
    { id: "heavy_melt_scrap_2", label: "Heavy melting scrap 2", default: 5 },
    { id: "pressed_bundles", label: "Pressed bundles", default: 0 },
    { id: "sheared_scrap", label: "Sheared scrap", default: 0 },
    { id: "steel_turnings", label: "Steel turnings", default: 0 },
    { id: "dri", label: "Direct reduced iron (DRI)", default: 0 },
    { id: "hbi", label: "Hot briquetted iron (HBI)", default: 5 },
    { id: "cast_iron_scrap", label: "Cast iron scrap", default: 0 },
] as const;

export const CAPACITY = {
    label: "Loading basket capacity",
    hint: "Amount of material loaded into the furnace",
    unit: "t",
    min: 20,
    max: 300,
    step: 5,
    default: 120,
} as const;

export function totalPct(mix: readonly { pct_of_metallic_mix: number }[]) {
    return mix.reduce((sum, item) => sum + item.pct_of_metallic_mix, 0);
}

/** The shares must add up to the whole metallic charge. */
export function isMixComplete(mix: readonly { pct_of_metallic_mix: number }[]) {
    return totalPct(mix) === 100;
}

export const mixFormSchema = z.object({
    capacity_t: z
        .number()
        .min(CAPACITY.min, `Minimum is ${CAPACITY.min}`)
        .max(CAPACITY.max, `Maximum is ${CAPACITY.max}`),
    mix: z
        .array(
            z.object({
                scrap_id: z.string(),
                pct_of_metallic_mix: z.number().min(0).max(100),
            }),
        )
        .refine(isMixComplete, "The mix must add up to 100%"),
});

export const defaultMixForm: z.infer<typeof mixFormSchema> = {
    capacity_t: CAPACITY.default,
    mix: SCRAPS.map(({ id, default: pct }) => ({ scrap_id: id, pct_of_metallic_mix: pct })),
};
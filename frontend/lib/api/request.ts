import type { MassBalanceRequest } from "@/lib/api/types";
import type { FurnaceFormValues } from "@/lib/furnace-form-schema";
import { findGrade } from "@/lib/steel-grade";

/** Converts the form into the body of POST /mass-balance. */
export function toMassBalanceRequest(values: FurnaceFormValues): MassBalanceRequest {
    // Limits edited by hand match no preset, so they go as a custom grade
    const grade = findGrade(values.element_limits);

    return {
        // The backend expects tonnes of each scrap, so the percentages are applied to the capacity.
        // Scraps left out of the mix are not sent.
        metallic_mix: Object.fromEntries(
            values.mix
                .filter(({ pct_of_metallic_mix }) => pct_of_metallic_mix > 0)
                .map(({ scrap_id, pct_of_metallic_mix }) => [
                    scrap_id,
                    (values.capacity_t * pct_of_metallic_mix) / 100,
                ]),
        ),
        // The tap temperature is not sent: the mass balance does not use it
        process_parameters: {
            slag_feo_pct: values.slag_feo_pct,
            slag_mgo_saturation_pct: values.slag_mgo_saturation_pct,
            slag_basicity: values.slag_basicity,
        },
        selected_steel_grade: {
            id: grade?.id ?? "custom",
            name: grade?.name ?? "Custom",
            element_limits: values.element_limits,
        },
    };
}
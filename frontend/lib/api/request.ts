import type { MassBalanceRequest } from "@/lib/api/types";
import type { FurnaceFormValues } from "@/lib/furnace-form-schema";
import { findGrade } from "@/lib/steel-grade";

export function toMassBalanceRequest(values: FurnaceFormValues): MassBalanceRequest {
    const grade = findGrade(values.element_limits);

    return {
        metallic_mix: Object.fromEntries(
            values.mix
                .filter(({ pct_of_metallic_mix }) => pct_of_metallic_mix > 0)
                .map(({ scrap_id, pct_of_metallic_mix }) => [
                    scrap_id,
                    (values.capacity_t * pct_of_metallic_mix) / 100,
                ]),
        ),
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
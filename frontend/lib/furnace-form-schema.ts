import { z } from "zod";

import { defaultFurnaceSettings, furnaceSettingsSchema } from "@/lib/furnace-settings";
import { defaultMixForm, mixFormSchema } from "@/lib/mix";
import { defaultSteelGradeForm, steelGradeFormSchema } from "@/lib/steel-grade";

/** Everything the page sends to the API: furnace settings, capacity, the mix and the steel limits. */
export const furnaceFormSchema = furnaceSettingsSchema
    .extend(mixFormSchema.shape)
    .extend(steelGradeFormSchema.shape);

export type FurnaceFormValues = z.infer<typeof furnaceFormSchema>;

export const defaultFurnaceFormValues: FurnaceFormValues = {
    ...defaultFurnaceSettings,
    ...defaultMixForm,
    ...defaultSteelGradeForm,
};
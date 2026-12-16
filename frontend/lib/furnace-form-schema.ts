import { z } from "zod";

import { defaultFurnaceSettings, furnaceSettingsSchema } from "@/lib/furnace-settings";
import { defaultMixForm, mixFormSchema } from "@/lib/mix";

/** Everything the page sends to the API: furnace settings, capacity and the mix. */
export const furnaceFormSchema = furnaceSettingsSchema.extend(mixFormSchema.shape);

export type FurnaceFormValues = z.infer<typeof furnaceFormSchema>;

export const defaultFurnaceFormValues: FurnaceFormValues = {
    ...defaultFurnaceSettings,
    ...defaultMixForm,
};
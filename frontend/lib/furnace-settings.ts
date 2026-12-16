import { z } from "zod";

/**
 * Single source of truth for each setting: the schema and the stepper UI both read it.
 * The limits are placeholders; align them with the backend constraints.
 */
export const FURNACE_SETTINGS = {
    tap_temperature_c: {
        label: "Tap temperature",
        hint: "Temperature of the steel at tapping",
        unit: "°C",
        min: 1500,
        max: 1700,
        step: 10,
        decimals: 0,
        default: 1600,
    },
    slag_feo_pct: {
        label: "FeO in slag",
        hint: "More FeO means less iron in the steel",
        unit: "%",
        min: 10,
        max: 40,
        step: 1,
        decimals: 0,
        default: 25,
    },
    slag_mgo_saturation_pct: {
        label: "MgO saturation",
        hint: "Protects the furnace lining",
        unit: "%",
        min: 5,
        max: 15,
        step: 0.5,
        decimals: 1,
        default: 9,
    },
    slag_basicity: {
        label: "Basicity",
        hint: "CaO to SiO₂ ratio in the slag",
        unit: "",
        min: 1,
        max: 4,
        step: 0.1,
        decimals: 1,
        default: 2,
    },
} as const;

export type FurnaceSettingName = keyof typeof FURNACE_SETTINGS;

export const SETTING_NAMES = Object.keys(FURNACE_SETTINGS) as FurnaceSettingName[];

const bounded = (name: FurnaceSettingName) =>
    z
        .number()
        .min(FURNACE_SETTINGS[name].min, `Minimum is ${FURNACE_SETTINGS[name].min}`)
        .max(FURNACE_SETTINGS[name].max, `Maximum is ${FURNACE_SETTINGS[name].max}`);

export const furnaceSettingsSchema = z.object({
    tap_temperature_c: bounded("tap_temperature_c"),
    slag_feo_pct: bounded("slag_feo_pct"),
    slag_mgo_saturation_pct: bounded("slag_mgo_saturation_pct"),
    slag_basicity: bounded("slag_basicity"),
});

export type FurnaceSettings = z.infer<typeof furnaceSettingsSchema>;

export const defaultFurnaceSettings: FurnaceSettings = {
    tap_temperature_c: FURNACE_SETTINGS.tap_temperature_c.default,
    slag_feo_pct: FURNACE_SETTINGS.slag_feo_pct.default,
    slag_mgo_saturation_pct: FURNACE_SETTINGS.slag_mgo_saturation_pct.default,
    slag_basicity: FURNACE_SETTINGS.slag_basicity.default,
};
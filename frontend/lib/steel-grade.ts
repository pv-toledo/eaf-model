import { z } from "zod";

/** Step of the +/- buttons on every limit, in percent. */
export const LIMIT_STEP_PCT = 0.005;

/**
 * Controlled elements, in the order the form and every grade list them.
 * `max` is the ceiling of the stepper. The values are placeholders; align them with the backend.
 */
export const STEEL_ELEMENTS = [
    { element: "c", symbol: "C", name: "Carbon", max: 2 },
    { element: "si", symbol: "Si", name: "Silicon", max: 1 },
    { element: "mn", symbol: "Mn", name: "Manganese", max: 2 },
    { element: "p", symbol: "P", name: "Phosphorus", max: 0.1 },
    { element: "s", symbol: "S", name: "Sulfur", max: 0.1 },
] as const;

/** A null minimum means "no minimum" and goes to the API as null. The backend requires a maximum. */
export type ElementLimit = {
    element: string;
    min_pct: number | null;
    max_pct: number;
};

export type SteelGrade = {
    id: string;
    name: string;
    /** Same order as STEEL_ELEMENTS. */
    element_limits: ElementLimit[];
};

export const STEEL_GRADES: SteelGrade[] = [
    {
        id: "low_carbon",
        name: "Low carbon",
        element_limits: [
            { element: "c", min_pct: 0.03, max_pct: 0.08 },
            { element: "si", min_pct: null, max_pct: 0.03 },
            { element: "mn", min_pct: 0.05, max_pct: 0.15 },
            { element: "p", min_pct: null, max_pct: 0.015 },
            { element: "s", min_pct: null, max_pct: 0.04 },
        ],
    },
    {
        id: "structural",
        name: "Structural",
        element_limits: [
            { element: "c", min_pct: 0.1, max_pct: 0.2 },
            { element: "si", min_pct: null, max_pct: 0.03 },
            { element: "mn", min_pct: 0.15, max_pct: 0.35 },
            { element: "p", min_pct: null, max_pct: 0.03 },
            { element: "s", min_pct: null, max_pct: 0.04 },
        ],
    },
    {
        id: "high_carbon",
        name: "High carbon",
        element_limits: [
            { element: "c", min_pct: 0.3, max_pct: 0.6 },
            { element: "si", min_pct: null, max_pct: 0.03 },
            { element: "mn", min_pct: 0.2, max_pct: 0.4 },
            { element: "p", min_pct: null, max_pct: 0.015 },
            { element: "s", min_pct: null, max_pct: 0.03 },
        ],
    },
];

/** Why a limit can't be used, or null when it is fine. */
export function limitError({ min_pct, max_pct }: Pick<ElementLimit, "min_pct" | "max_pct">) {
    if (min_pct !== null && min_pct > max_pct) return "The minimum is above the maximum.";
    return null;
}

export function areLimitsValid(limits: readonly ElementLimit[]) {
    return limits.every((limit) => limitError(limit) === null);
}

/** The preset whose limits match the current ones, if any. Edited limits match none. */
export function findGrade(limits: readonly ElementLimit[]) {
    return STEEL_GRADES.find((grade) =>
        grade.element_limits.every(
            (preset, i) => preset.min_pct === limits[i]?.min_pct && preset.max_pct === limits[i]?.max_pct,
        ),
    );
}

export const steelGradeFormSchema = z.object({
    element_limits: z.array(
        z
            .object({
                element: z.string(),
                min_pct: z.number().min(0).nullable(),
                max_pct: z.number().min(0),
            })
            .refine((limit) => limitError(limit) === null, "Invalid limits"),
    ),
});

export const defaultSteelGradeForm: z.infer<typeof steelGradeFormSchema> = {
    element_limits: STEEL_GRADES[0].element_limits,
};
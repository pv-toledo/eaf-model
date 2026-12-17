"use client";

import { useController, useFormContext, useWatch } from "react-hook-form";

import { CollapsibleStepCard } from "@/components/collapsible-step-card";
import { Stepper } from "@/components/stepper";
import { Button } from "@/components/ui/button";
import { CardContent, CardFooter } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { FurnaceFormValues } from "@/lib/furnace-form-schema";
import {
    areLimitsValid,
    findGrade,
    LIMIT_STEP_PCT,
    limitError,
    STEEL_ELEMENTS,
    STEEL_GRADES,
    type ElementLimit,
} from "@/lib/steel-grade";

function GradePresets() {
    const { control, setValue } = useFormContext<FurnaceFormValues>();
    const limits = useWatch({ control, name: "element_limits" });
    const activeId = findGrade(limits)?.id;

    return (
        <ToggleGroup
            aria-label="Steel grade"
            value={activeId ? [activeId] : []}
            onValueChange={([id]) => {
                // Clicking the active preset emits an empty array; keep it selected instead
                const grade = STEEL_GRADES.find((preset) => preset.id === id);
                if (grade) setValue("element_limits", grade.element_limits, { shouldValidate: true });
            }}
            className="w-full flex-wrap"
        >
            {STEEL_GRADES.map(({ id, name }) => (
                <ToggleGroupItem
                    key={id}
                    value={id}
                    variant="outline"
                    className="h-9 rounded-full px-4 text-sm font-semibold aria-pressed:bg-primary aria-pressed:text-primary-foreground sm:h-10"
                >
                    {name}
                </ToggleGroupItem>
            ))}
        </ToggleGroup>
    );
}

function LimitRow({ index }: { index: number }) {
    const { control } = useFormContext<FurnaceFormValues>();
    const { name, symbol, max } = STEEL_ELEMENTS[index];
    const { field: minField } = useController({ name: `element_limits.${index}.min_pct`, control });
    const { field: maxField } = useController({ name: `element_limits.${index}.max_pct`, control });
    const error = limitError({ min_pct: minField.value, max_pct: maxField.value });

    const limitProps = {
        min: 0,
        max,
        step: LIMIT_STEP_PCT,
        decimals: 3,
        size: "compact",
    } as const;

    return (
        <div className="flex flex-col gap-2 py-2 sm:py-2.5">
            <div className="flex items-baseline gap-2">
                <span className="text-sm font-bold sm:text-base">{name}</span>
                <span className="font-mono text-xs text-muted-foreground sm:text-sm">{symbol}</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground">Min</span>
                    <Stepper
                        {...limitProps}
                        nullable
                        label={`${name} minimum`}
                        value={minField.value}
                        onChange={minField.onChange}
                    />
                </div>
                <div className="flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground">Max</span>
                    <Stepper
                        {...limitProps}
                        label={`${name} maximum`}
                        value={maxField.value}
                        onChange={maxField.onChange}
                    />
                </div>
            </div>

            {error && (
                <p role="status" className="text-xs font-semibold text-warning-foreground sm:text-sm">
                    {error}
                </p>
            )}
        </div>
    );
}

/** "C 0.030–0.080", or "Si ≤ 0.030" when the element has no minimum. */
function formatLimit({ element, min_pct, max_pct }: ElementLimit) {
    const symbol = STEEL_ELEMENTS.find((item) => item.element === element)?.symbol ?? element;
    const range =
        min_pct === null
            ? `≤ ${max_pct.toFixed(3)}`
            : `${min_pct.toFixed(3)}–${max_pct.toFixed(3)}`;

    return `${symbol} ${range}`;
}

/** What the card holds while it is closed: the grade and its limits, or what to fix. */
function SteelSummary() {
    const { control } = useFormContext<FurnaceFormValues>();
    const limits = useWatch({ control, name: "element_limits" });

    if (!areLimitsValid(limits)) {
        return (
            <span className="font-semibold text-warning-foreground">A minimum is above its maximum.</span>
        );
    }
    return `${findGrade(limits)?.name ?? "Custom"} · ${limits.map(formatLimit).join(" · ")}`;
}

export function SteelCard() {
    const { resetField } = useFormContext<FurnaceFormValues>();

    return (
        <CollapsibleStepCard
            step={2}
            title="Steel composition at tapping"
            summary={<SteelSummary />}
            bordered={false}
        >
            <CardContent className="flex flex-col gap-3">
                <GradePresets />
                <div className="flex flex-col divide-y border-t">
                    {STEEL_ELEMENTS.map(({ element }, index) => (
                        <LimitRow key={element} index={index} />
                    ))}
                </div>
            </CardContent>

            <CardFooter>
                <Button
                    type="button"
                    variant="ghost"
                    className="-ml-2.5 font-bold"
                    onClick={() => resetField("element_limits")}
                >
                    Reset to defaults
                </Button>
            </CardFooter>
        </CollapsibleStepCard>
    );
}
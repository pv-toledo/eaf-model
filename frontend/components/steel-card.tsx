"use client";

import { useController, useFormContext, useWatch } from "react-hook-form";

import { StepHeader } from "@/components/step-header";
import { Stepper } from "@/components/stepper";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { FurnaceFormValues } from "@/lib/furnace-form-schema";
import {
    findGrade,
    LIMIT_STEP_PCT,
    limitError,
    STEEL_ELEMENTS,
    STEEL_GRADES,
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

export function SteelCard() {
    const { resetField } = useFormContext<FurnaceFormValues>();

    return (
        <Card className="gap-0 rounded-2xl">
            <StepHeader
                step={2}
                title="Target steel"
                description="Chemical limits of the liquid steel, in %."
                bordered={false}
            />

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
        </Card>
    );
}
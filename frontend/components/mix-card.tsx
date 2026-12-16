"use client";

import { useController, useFormContext, useWatch } from "react-hook-form";

import { StepHeader } from "@/components/step-header";
import { StepperRow } from "@/components/stepper";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import type { FurnaceFormValues } from "@/lib/furnace-form-schema";
import { CAPACITY, isMixComplete, MIX_STEP, SCRAPS, totalPct } from "@/lib/mix";

function CapacityRow() {
    const { control } = useFormContext<FurnaceFormValues>();
    const { field } = useController({ name: "capacity_t", control });

    return (
        <StepperRow
            label={CAPACITY.label}
            hint={CAPACITY.hint}
            unit={CAPACITY.unit}
            min={CAPACITY.min}
            max={CAPACITY.max}
            step={CAPACITY.step}
            value={field.value}
            onChange={field.onChange}
        />
    );
}

function MixRow({ index, label }: { index: number; label: string }) {
    const { control } = useFormContext<FurnaceFormValues>();
    const { field } = useController({ name: `mix.${index}.pct_of_metallic_mix`, control });

    return (
        <StepperRow
            label={label}
            unit="%"
            min={0}
            max={100}
            step={MIX_STEP}
            value={field.value}
            onChange={field.onChange}
        />
    );
}

function MixTotal() {
    const { control } = useFormContext<FurnaceFormValues>();
    const mix = useWatch({ control, name: "mix" });
    const total = totalPct(mix);
    const isComplete = isMixComplete(mix);
    const difference = Math.abs(100 - total);

    return (
        <div className="flex flex-col gap-1.5 py-3 sm:py-3.5">
            <div className="flex items-center justify-between text-sm font-bold">
                <span>Total</span>
                <span className="font-mono font-semibold">{total}%</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                <div
                    className={`h-full rounded-full ${isComplete ? "bg-primary" : "bg-highlight"}`}
                    style={{ width: `${Math.min(total, 100)}%` }}
                />
            </div>
            {!isComplete && (
                <p role="status" className="text-sm font-semibold text-warning-foreground">
                    {total > 100
                        ? `Remove ${difference}% to reach 100%.`
                        : `Add ${difference}% to reach 100%.`}
                </p>
            )}
        </div>
    );
}

export function MixCard() {
    const { resetField } = useFormContext<FurnaceFormValues>();

    return (
        <Card className="gap-0 rounded-2xl">
            <StepHeader
                step={3}
                title="Choose your mix"
                description="Share of each material in the metallic charge."
            />

            <CardContent className="flex flex-col">
                <div className="border-b">
                    <CapacityRow />
                </div>
                {/* The catalog flows top to bottom into two columns on wide screens */}
                <div className="lg:columns-2 lg:gap-x-8">
                    {SCRAPS.map(({ id, label }, index) => (
                        <div key={id} className="break-inside-avoid border-b">
                            <MixRow index={index} label={label} />
                        </div>
                    ))}
                </div>
                <MixTotal />
            </CardContent>

            <CardFooter>
                <Button
                    type="button"
                    variant="ghost"
                    className="-ml-2.5 font-bold"
                    onClick={() => {
                        resetField("capacity_t");
                        resetField("mix");
                    }}
                >
                    Reset to defaults
                </Button>
            </CardFooter>
        </Card>
    );
}
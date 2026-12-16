"use client";

import { useController, useFormContext, useWatch } from "react-hook-form";

import { StepperRow } from "@/components/stepper";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import { FurnaceFormValues } from "@/lib/furnace-form-schema";
import { CAPACITY, MIX_STEP, SCRAPS, totalPct } from "@/lib/mix";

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
    const total = totalPct(useWatch({ control, name: "mix" }));
    const isComplete = total === 100;
    const difference = Math.abs(100 - total);

    return (
        <div className="flex flex-col gap-1.5 py-3.5">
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
            <CardHeader>
                <div className="flex items-center gap-4 border-b pb-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                        2
                    </span>
                    <div className="flex flex-col gap-0.5">
                        <CardTitle className="text-xl font-extrabold tracking-tight">Choose your mix</CardTitle>
                        <CardDescription>Share of each material in the metallic charge.</CardDescription>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="flex flex-col divide-y">
                <CapacityRow />
                {SCRAPS.map(({ id, label }, index) => (
                    <MixRow key={id} index={index} label={label} />
                ))}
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
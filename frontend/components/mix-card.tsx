"use client";

import { ChevronRight } from "lucide-react";
import { useController, useFormContext, useWatch } from "react-hook-form";

import { ScrapComposition } from "@/components/scrap-composition";
import { StepHeader } from "@/components/step-header";
import { Stepper, StepperRow } from "@/components/stepper";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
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

function MixRow({ index, id, label }: { index: number; id: string; label: string }) {
    const { control } = useFormContext<FurnaceFormValues>();
    const { field } = useController({ name: `mix.${index}.pct_of_metallic_mix`, control });

    return (
        <Collapsible>
            <div className="flex items-center justify-between gap-3 py-2 sm:py-2.5">
                <CollapsibleTrigger className="group flex min-w-0 items-center gap-1 rounded-md text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-data-panel-open:rotate-90" />
                    <span className="text-sm font-bold sm:text-base">{label}</span>
                </CollapsibleTrigger>
                <Stepper
                    label={label}
                    unit="%"
                    min={0}
                    max={100}
                    step={MIX_STEP}
                    value={field.value}
                    onChange={field.onChange}
                />
            </div>

            <CollapsibleContent>
                <ScrapComposition scrapId={id} />
            </CollapsibleContent>
        </Collapsible>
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
        <Card id="mix" className="@container scroll-mt-4 gap-0 rounded-2xl">
            <StepHeader
                step={1}
                title="Choose your mix"
                description="Share of each material. Select a name to see its composition."
            />

            <CardContent className="flex flex-col">
                <div className="border-b">
                    <CapacityRow />
                </div>
                <div className="@3xl:columns-2 @3xl:gap-x-8">
                    {SCRAPS.map(({ id, label }, index) => (
                        <div key={id} className="break-inside-avoid border-b">
                            <MixRow index={index} id={id} label={label} />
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
"use client";

import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import { FurnaceDiagram, type FurnaceView } from "@/components/furnace-diagram";
import { useFurnaceResult } from "@/components/furnace-form";
import { StepHeader } from "@/components/step-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { FurnaceFormValues } from "@/lib/furnace-form-schema";
import { isMixComplete } from "@/lib/mix";
import { areLimitsValid } from "@/lib/steel-grade";

const VIEWS = {
    mass: {
        label: "Mass balance",
        description: "Every tonne that goes in ends up in the steel, the slag or the gas.",
        available: true,
    },
    energy: {
        label: "Energy balance",
        description: "Electricity and chemical heat must cover the heat in the steel and slag.",
        available: false,
    },
} as const satisfies Record<FurnaceView, { label: string; description: string; available: boolean }>;

const VIEW_IDS = Object.keys(VIEWS) as FurnaceView[];

function isView(value: string | undefined): value is FurnaceView {
    return value !== undefined && value in VIEWS;
}

function CalculateButton() {
    const { control, formState } = useFormContext<FurnaceFormValues>();
    const mix = useWatch({ control, name: "mix" });
    const limits = useWatch({ control, name: "element_limits" });

    return (
        <Button
            type="submit"
            size="lg"
            disabled={formState.isSubmitting || !isMixComplete(mix) || !areLimitsValid(limits)}
            className="w-full sm:w-auto"
        >
            Calculate
        </Button>
    );
}
export function InsideFurnaceCard() {
    const result = useFurnaceResult();
    const [view, setView] = useState<FurnaceView>("mass");

    return (
        <Card className="order-first w-full min-w-0 gap-0 rounded-2xl xl:order-0">
            <StepHeader title="Inside the furnace" description={VIEWS[view].description}>
                <CalculateButton />
            </StepHeader>

            <CardContent className="flex flex-col gap-3 pt-4">
                <ToggleGroup
                    aria-label="Balance type"
                    spacing={1}
                    value={[view]}
                    onValueChange={([next]) => isView(next) && setView(next)}
                    className="rounded-lg bg-muted p-0.5"
                >
                    {VIEW_IDS.map((id) => (
                        <ToggleGroupItem
                            key={id}
                            value={id}
                            disabled={!VIEWS[id].available}
                            className="h-8 gap-1.5 rounded-md px-3 text-sm font-semibold aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                        >
                            {VIEWS[id].label}
                            {!VIEWS[id].available && (
                                <Badge className="bg-warning font-bold text-warning-foreground">Soon</Badge>
                            )}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>

                <FurnaceDiagram {...result} view={view} />
            </CardContent>
        </Card>
    );
}
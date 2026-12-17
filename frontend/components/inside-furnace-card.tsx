"use client";

import { useEffect, useRef, useState } from "react";

import { FurnaceActions } from "@/components/calculate-controls";
import { FurnaceDiagram, type FurnaceView } from "@/components/furnace-diagram";
import { useFurnaceResult } from "@/components/furnace-form";
import { MassBalanceResults } from "@/components/mass-balance-results";
import { StepHeader } from "@/components/step-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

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

export function InsideFurnaceCard() {
    const { details, ...diagram } = useFurnaceResult();
    const [view, setView] = useState<FurnaceView>("mass");
    const cardRef = useRef<HTMLDivElement>(null);

    // A calculation started from further down the page: bring the furnace back into view
    useEffect(() => {
        const card = cardRef.current;
        if (diagram.status !== "calculating" || !card) return;
        if (card.getBoundingClientRect().top >= 0) return;

        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        card.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
    }, [diagram.status]);

    return (
        <Card ref={cardRef} className="w-full min-w-0 scroll-mt-4 gap-0 rounded-2xl">
            <StepHeader title="Inside the furnace" description={VIEWS[view].description}>
                <FurnaceActions />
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

                <FurnaceDiagram {...diagram} view={view} />

                {view === "mass" && details && <MassBalanceResults details={details} />}
            </CardContent>
        </Card>
    );
}
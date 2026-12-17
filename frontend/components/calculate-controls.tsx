"use client";

import { useFormContext, useWatch } from "react-hook-form";

import { Button, buttonVariants } from "@/components/ui/button";
import type { FurnaceFormValues } from "@/lib/furnace-form-schema";
import { isMixComplete, totalPct } from "@/lib/mix";
import { areLimitsValid } from "@/lib/steel-grade";
import { cn } from "@/lib/utils";

function CalculateButton({ className }: { className?: string }) {
    const { control, formState } = useFormContext<FurnaceFormValues>();
    const mix = useWatch({ control, name: "mix" });
    const limits = useWatch({ control, name: "element_limits" });

    return (
        <Button
            type="submit"
            size="lg"
            disabled={formState.isSubmitting || !isMixComplete(mix) || !areLimitsValid(limits)}
            className={className}
        >
            Calculate
        </Button>
    );
}

/** The current mix in a few numbers, so the button says what it is about to calculate. */
function useMixSummary() {
    const { control } = useFormContext<FurnaceFormValues>();
    const capacity = useWatch({ control, name: "capacity_t" });
    const mix = useWatch({ control, name: "mix" });

    return {
        capacity,
        materials: mix.filter((item) => item.pct_of_metallic_mix > 0).length,
        total: totalPct(mix),
        isComplete: isMixComplete(mix),
    };
}

/** Summary of the mix that jumps to the mix card. */
function MixSummaryLink() {
    const { capacity, materials, total, isComplete } = useMixSummary();

    return (
        <a
            href="#mix"
            className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "gap-1.5 px-4 font-semibold",
            )}
        >
            {isComplete ? (
                `Mix: ${capacity} t · ${materials} ${materials === 1 ? "material" : "materials"}`
            ) : (
                <span className="text-warning-foreground">Mix adds up to {total}%</span>
            )}
            <span className="font-normal text-muted-foreground">Edit</span>
        </a>
    );
}

/** Actions in the header of the furnace card. Below xl they move to <MobileCalculateBar>. */
export function FurnaceActions() {
    return (
        <div className="hidden items-center gap-3 xl:flex">
            <MixSummaryLink />
            <CalculateButton />
        </div>
    );
}

/** Calculate button fixed to the bottom of the screen, so it is within reach from any step. */
export function MobileCalculateBar() {
    const { capacity, materials, total, isComplete } = useMixSummary();

    return (
        <div className="fixed inset-x-0 bottom-0 z-10 flex items-center justify-between gap-3 border-t bg-card px-4 py-3 xl:hidden">
            <a href="#mix" className="flex min-w-0 flex-col rounded-lg border px-3 py-1.5 text-left">
                <span className={cn("text-sm font-bold", !isComplete && "text-warning-foreground")}>
                    {capacity} t · {total}%
                </span>
                <span className="truncate text-xs text-muted-foreground">
                    {materials} {materials === 1 ? "material" : "materials"} · Edit
                </span>
            </a>
            <CalculateButton className="px-6" />
        </div>
    );
}
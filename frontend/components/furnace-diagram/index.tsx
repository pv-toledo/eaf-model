"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

import { buildArrows, VH, VW } from "./flows";
import { FurnaceBody } from "./furnace-body";
import type { FurnaceDiagramState, FurnaceView } from "./types";

export type {
    FlowId,
    FurnaceDiagramState,
    FurnaceFlows,
    FurnaceStatus,
    FurnaceView
} from "./types";

const ARIA_LABEL: Record<FurnaceDiagramState["status"], string> = {
    idle: "Cross-section of an empty electric arc furnace with the three graphite electrodes switched off. The bath is empty, and the EBT, the eccentric bottom tapping hole, is on the sloped bottom at the right.",
    calculating:
        "Cross-section of an electric arc furnace with the three graphite electrodes switched on and pulsing while the balance is being calculated.",
    done: "Cross-section of an electric arc furnace. Three glowing graphite electrodes pass through the roof into a cylindrical shell. Below it, a wider hearth with a sloped bottom holds slag on top of liquid steel. Steel is tapped from the bottom through the EBT, the eccentric bottom tapping hole.",
};

const CAPTION: Record<FurnaceDiagramState["status"], string> = {
    idle: "Schematic cross-section of the furnace, waiting for a calculation.",
    calculating: "Calculating the mass balance…",
    done: "Schematic cross-section. Arrow thickness shows the amount. Inputs enter from the left and outputs leave on the right. Steel is tapped from the bottom through the EBT (eccentric bottom tapping), and slag leaves through the side.",
};

type FurnaceDiagramProps = FurnaceDiagramState & {
    /** Balance to display once calculated. Defaults to "mass". */
    view?: FurnaceView;
    className?: string;
};

/**
 * Flows fade in after the bath has started to fill. Needs tw-animate-css, which
 * shadcn installs. The fill mode is an arbitrary property because tailwind-merge
 * (inside `cn`) would read `fill-mode-*` as an SVG fill colour and drop the arrow colour.
 */
const REVEAL =
    "animate-in fade-in delay-300 duration-500 [animation-fill-mode:backwards] motion-reduce:animate-none";

/**
 * Cross-section of an electric arc furnace with the mass (or energy) balance
 * drawn as arrows.
 *
 * Renders an inline SVG on a 760×530 viewBox. Arrows are polygons derived from
 * the flow values; their labels are HTML overlays, so text keeps its size
 * instead of scaling with the drawing. The component fills the width of its
 * parent: size it from outside with `className`.
 *
 * State changes are animated with CSS transitions, so the parent only switches
 * `status`: "idle" → "calculating" when the request starts, then "done" with
 * `flows` when the result arrives. Going back to "calculating" from "done" (a
 * recalculation) keeps the furnace full and only hides the flows.
 */
export function FurnaceDiagram(props: FurnaceDiagramProps) {
    const { view = "mass", className, status } = props;
    const arrows = props.status === "done" ? buildArrows(view, props.flows) : [];

    // Adjust state during render (React's recommended pattern for derived state):
    // "done" fills the furnace, "idle" empties it, "calculating" leaves it as is.
    const [filled, setFilled] = useState(status === "done");
    if (status === "done" && !filled) setFilled(true);
    if (status === "idle" && filled) setFilled(false);

    return (
        <figure
            aria-busy={status === "calculating"}
            className={cn("@container flex flex-col gap-3", className)}
        >
            <div className="relative aspect-[760/530] w-full">
                <svg
                    viewBox={`0 0 ${VW} ${VH}`}
                    role="img"
                    aria-label={ARIA_LABEL[status]}
                    className="absolute inset-0 size-full"
                >
                    <FurnaceBody status={status} filled={filled} />
                    {arrows.map((a) => (
                        <polygon key={a.id} points={a.points} aria-hidden="true" className={cn(a.fill, REVEAL)} />
                    ))}
                </svg>

                {/* Overlay labels, shown only when the container is at least 36rem wide.
            Font size follows the container width (cqw). */}
                {arrows.map((a) => (
                    <div
                        key={a.id}
                        className={cn(
                            "absolute hidden -translate-y-full items-baseline gap-[0.5em] whitespace-nowrap leading-tight @xl:flex",
                            REVEAL,
                        )}
                        style={a.style}
                    >
                        <span
                            className="font-bold text-foreground-soft"
                            style={{ fontSize: "clamp(9px, 1.5cqw, 11.5px)" }}
                        >
                            {a.label}
                        </span>
                        <span
                            className="font-mono font-semibold text-foreground"
                            style={{ fontSize: "clamp(10px, 1.7cqw, 13px)" }}
                        >
                            {a.value}
                        </span>
                    </div>
                ))}
            </div>

            {/* Legend that replaces the overlay labels on narrow containers */}
            {arrows.length > 0 && (
                <ul className={cn("grid grid-cols-1 gap-x-6 gap-y-1.5 @md:grid-cols-2 @xl:hidden", REVEAL)}>
                    {arrows.map((a) => (
                        <li key={a.id} className="flex items-center gap-2 text-xs sm:text-sm">
                            <span aria-hidden="true" className={cn("size-3 shrink-0 rounded-sm", a.dot)} />
                            <span className="text-foreground-soft">{a.label}</span>
                            <span className="ml-auto font-mono font-semibold text-foreground">{a.value}</span>
                        </li>
                    ))}
                </ul>
            )}

            <figcaption
                aria-live="polite"
                className="flex items-center gap-2 text-xs text-muted-foreground sm:text-sm"
            >
                {status === "calculating" && (
                    <span
                        aria-hidden="true"
                        className="size-3.5 shrink-0 rounded-full border-2 border-current border-t-transparent motion-safe:animate-spin"
                    />
                )}
                {CAPTION[status]}
            </figcaption>
        </figure>
    );
}
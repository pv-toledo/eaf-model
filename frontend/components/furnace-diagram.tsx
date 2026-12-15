"use client";

import { useId, useState, type CSSProperties } from "react";

import { cn } from "@/lib/utils";

/**
 * Electric arc furnace diagram with three states: idle, calculating and done.
 *
 * Renders an inline SVG on a 760×530 viewBox. Flow arrows are polygons derived
 * from the flow values. Their labels are HTML overlays positioned in percentages,
 * so the text keeps its size instead of scaling with the drawing.
 */

export type FurnaceView = "mass" | "energy";

export type FlowId =
    // Mass balance (t)
    | "scrap"
    | "lime"
    | "oxygen"
    | "carbon"
    // Energy balance (MWh)
    | "electricity"
    | "ironOxidation"
    | "carbonBurning"
    | "smpOxidation"
    // Outputs, shared by both views
    | "steel"
    | "slag";

export type FurnaceFlows = Partial<Record<FlowId, number>>;

/**
 * - "idle": empty furnace, electrodes off.
 * - "calculating": electrodes switched on, arc flickering, no flows drawn yet.
 * - "done": bath filled, electrodes at full glow, flows drawn.
 */
export type FurnaceStatus = "idle" | "calculating" | "done";

type Slot = "in1" | "in2" | "in3" | "in4" | "top" | "steel" | "slag";

type Geometry = { x1: number; y1: number; x2: number; y2: number; width?: number };

const VW = 760;
const VH = 530;

/** Fixed arrow positions in viewBox units: inputs on the left, outputs on the right. */
const SLOTS: Record<Slot, Geometry> = {
    in1: { x1: 20, y1: 136, x2: 272, y2: 136 }, // roof (scrap)
    in2: { x1: 20, y1: 178, x2: 234, y2: 178 }, // roof ring
    in3: { x1: 20, y1: 214, x2: 258, y2: 214 }, // shell wall
    in4: { x1: 20, y1: 252, x2: 258, y2: 252 }, // shell wall
    top: { x1: 380, y1: 2, x2: 380, y2: 40 }, // electricity, down onto the electrodes
    steel: { x1: 513, y1: 396, x2: 513, y2: 484, width: 16 }, // EBT outlet; fixed width matches the tap stream
    slag: { x1: 558, y1: 304, x2: 738, y2: 304 }, // side outlet
};

/** Label and color per flow. Class names are spelled out in full so Tailwind can detect them. */
const FLOWS: Record<FlowId, { label: string; fill: string; dot: string }> = {
    scrap: { label: "Scrap and pig iron", fill: "fill-flow-scrap", dot: "bg-flow-scrap" },
    lime: { label: "Lime", fill: "fill-flow-lime", dot: "bg-flow-lime" },
    oxygen: { label: "Oxygen", fill: "fill-flow-oxygen", dot: "bg-flow-oxygen" },
    carbon: { label: "Carbon and electrodes", fill: "fill-flow-carbon", dot: "bg-flow-carbon" },
    electricity: { label: "Electricity", fill: "fill-flow-electricity", dot: "bg-flow-electricity" },
    ironOxidation: { label: "Iron oxidation", fill: "fill-flow-oxygen", dot: "bg-flow-oxygen" },
    carbonBurning: { label: "Carbon burning", fill: "fill-flow-scrap", dot: "bg-flow-scrap" },
    smpOxidation: { label: "Si, Mn and P oxidation", fill: "fill-flow-lime", dot: "bg-flow-lime" },
    steel: { label: "Liquid steel", fill: "fill-flow-steel", dot: "bg-flow-steel" },
    slag: { label: "Slag", fill: "fill-flow-slag", dot: "bg-flow-slag" },
};

/** Flows shown in each view, and the slot each one occupies. */
const VIEWS: Record<FurnaceView, { unit: string; flows: [FlowId, Slot][] }> = {
    mass: {
        unit: "t",
        flows: [
            ["scrap", "in1"],
            ["lime", "in2"],
            ["oxygen", "in3"],
            ["carbon", "in4"],
            ["slag", "slag"],
            ["steel", "steel"],
        ],
    },
    energy: {
        unit: "MWh",
        flows: [
            ["electricity", "top"],
            ["ironOxidation", "in2"],
            ["carbonBurning", "in3"],
            ["smpOxidation", "in4"],
            ["slag", "slag"],
            ["steel", "steel"],
        ],
    },
};

/** Arrow thickness grows with the square root of the value, clamped to 6–18 units. */
const widthFor = (value: number) =>
    Math.max(6, Math.min(18, Math.sqrt(value) * 3));

/** Builds a straight arrow (shaft plus head). Also returns the head half-width, used to place labels. */
function arrowShape({ x1, y1, x2, y2 }: Geometry, w: number) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const ux = dx / len;
    const uy = dy / len;
    const px = -uy;
    const py = ux;
    const headLen = Math.min(len * 0.6, Math.max(14, w * 0.8));
    const headHalf = w / 2 + Math.max(4, w * 0.25);
    const h = w / 2;
    const bx = x2 - ux * headLen;
    const by = y2 - uy * headLen;
    const pts: [number, number][] = [
        [x1 + px * h, y1 + py * h],
        [bx + px * h, by + py * h],
        [bx + px * headHalf, by + py * headHalf],
        [x2, y2],
        [bx - px * headHalf, by - py * headHalf],
        [bx - px * h, by - py * h],
        [x1 - px * h, y1 - py * h],
    ];
    return {
        points: pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" "),
        headHalf,
    };
}

/** Label anchor as a percentage of the viewBox. Labels are bottom-anchored (see -translate-y-full). */
function labelPosition(slot: Slot, g: Geometry, w: number, headHalf: number): CSSProperties {
    let left: number;
    let top: number;
    if (slot === "top") {
        left = g.x1 + w / 2 + 12;
        top = 28;
    } else if (slot === "steel") {
        left = g.x1 + headHalf + 8;
        top = 452;
    } else {
        left = g.x1 + 4;
        top = g.y1 - headHalf - 3;
    }
    return { left: `${(left / VW) * 100}%`, top: `${(top / VH) * 100}%` };
}

const ELECTRODE_X = [327, 357, 387];
const NUT_X = [322, 352, 382];

/** Electrode glow opacity per status. Spelled out so Tailwind can detect the classes. */
const ELECTRODE_GLOW: Record<FurnaceStatus, string> = {
    idle: "opacity-0",
    calculating: "opacity-30",
    done: "opacity-100",
};

/**
 * `filled` drives the bath, slag and tap stream. It is kept apart from `status` so
 * that recalculating a finished result keeps the furnace full instead of draining it.
 */
function FurnaceBody({ status, filled }: { status: FurnaceStatus; filled: boolean }) {
    const glowId = useId();
    return (
        <>
            <defs>
                {/* Electrode glow, from the top of the shell (y=188) to the slag line (y=304) */}
                <linearGradient id={glowId} gradientUnits="userSpaceOnUse" x1="0" y1="188" x2="0" y2="304">
                    <stop offset="0" style={{ stopColor: "var(--furnace-glow-1)" }} />
                    <stop offset="0.224" style={{ stopColor: "var(--furnace-glow-2)" }} />
                    <stop offset="0.448" style={{ stopColor: "var(--furnace-glow-3)" }} />
                    <stop offset="0.638" style={{ stopColor: "var(--furnace-glow-4)" }} />
                    <stop offset="1" style={{ stopColor: "var(--furnace-glow-5)" }} />
                </linearGradient>
            </defs>

            {/* Support cradle */}
            <path d="M318 396 L422 396 L410 416 L330 416 Z" className="fill-furnace-line" />

            {/* Casing: cylindrical shell, side steps and a chamber with a chamfered bottom */}
            <path
                d="M250 184 L250 262 L186 262 L186 348 L304 396 L436 396 L554 348 L554 262 L490 262 L490 184 Z"
                className="fill-furnace-shell stroke-furnace-line"
                strokeWidth={2.5}
                strokeLinejoin="miter"
            />

            {/* Interior: chamber, shell cavity, steel bath and slag */}
            <path d="M202 280 L538 280 L538 338 L430 382 L310 382 L202 338 Z" className="fill-furnace-chamber" />
            <rect x="262" y="188" width="216" height="96" className="fill-furnace-inside" />
            <rect x="262" y="188" width="16" height="96" className="fill-furnace-inside-edge" />
            <rect x="462" y="188" width="16" height="96" className="fill-furnace-inside-edge" />
            <path
                d="M202 316 L538 316 L538 338 L430 382 L310 382 L202 338 Z"
                className={cn(
                    "origin-bottom fill-flow-steel transition-transform duration-700 ease-out [transform-box:fill-box] motion-reduce:transition-none",
                    filled ? "scale-y-100" : "scale-y-0",
                )}
            />
            <ellipse
                cx="370"
                cy="324"
                rx="84"
                ry="9"
                className={cn(
                    "fill-furnace-bath-glow transition-opacity delay-300 duration-500 motion-reduce:transition-none",
                    filled ? "opacity-85" : "opacity-0",
                )}
            />
            <path
                d="M203 316 L203 306 L220 302 L246 306 L274 301 L304 305 L336 300 L368 305 L402 300 L434 305 L464 301 L494 306 L520 302 L537 306 L537 316 Z"
                className={cn(
                    "fill-flow-slag transition-opacity delay-300 duration-500 motion-reduce:transition-none",
                    filled ? "opacity-100" : "opacity-0",
                )}
            />

            {/* Roof and roof ring */}
            <path
                d="M242 178 L246 168 Q250 160 258 152 L278 132 Q284 124 294 124 L446 124 Q456 124 462 132 L482 152 Q490 160 494 168 L498 178 Z"
                className="fill-furnace-shell stroke-furnace-line"
                strokeWidth={2.5}
                strokeLinejoin="round"
            />
            <rect x="236" y="176" width="268" height="12" rx="3" className="fill-furnace-line" />

            {/* EBT: short tube on the sloped bottom */}
            <rect
                x="505"
                y="334"
                width="16"
                height="52"
                className={cn(
                    "transition-colors duration-500 motion-reduce:transition-none",
                    filled ? "fill-flow-steel" : "fill-furnace-chamber",
                )}
            />
            <path
                d="M505 366 L505 386 M521 358 L521 386"
                fill="none"
                strokeWidth={1.5}
                className="stroke-furnace-line"
            />

            {/* Electrodes, clamp and nuts */}
            {ELECTRODE_X.map((x) => (
                <g key={x}>
                    <rect x={x} y="40" width="26" height="264" className="fill-furnace-electrode" />
                    <rect x={x + 4} y="40" width="6" height="264" className="fill-furnace-inside-edge" />
                    {/* Glow layer: fades in over the dark electrode as the furnace heats up */}
                    <rect
                        x={x}
                        y="188"
                        width="26"
                        height="116"
                        fill={`url(#${glowId})`}
                        className={cn(
                            "transition-opacity duration-500 motion-reduce:transition-none",
                            ELECTRODE_GLOW[status],
                        )}
                    />
                    {/* Pulse layer for "calculating". The wrapper fades it in and out; the
              pulse runs on the inner rect so the two never fight over opacity.
              The fade-in delay keeps near-instant calculations from flashing it. */}
                    <g
                        aria-hidden="true"
                        className={cn(
                            "transition-opacity duration-300 motion-reduce:transition-none",
                            status === "calculating" ? "opacity-70 delay-150" : "opacity-0",
                        )}
                    >
                        <rect
                            x={x}
                            y="188"
                            width="26"
                            height="116"
                            fill={`url(#${glowId})`}
                            className="motion-safe:animate-pulse"
                            style={{ animationDuration: "900ms" }}
                        />
                    </g>
                </g>
            ))}

            <rect
                x="316"
                y="76"
                width="108"
                height="10"
                strokeWidth={1.5}
                className="fill-chart-5 stroke-furnace-line"
            />
            {NUT_X.map((x) => (
                <rect
                    key={x}
                    x={x}
                    y="70"
                    width="36"
                    height="22"
                    rx="3"
                    strokeWidth={2}
                    className="fill-furnace-shell stroke-furnace-line"
                />
            ))}
        </>
    );
}

const ARIA_LABEL: Record<FurnaceStatus, string> = {
    idle: "Cross-section of an empty electric arc furnace with the three graphite electrodes switched off. The bath is empty, and the EBT, the eccentric bottom tapping hole, is on the sloped bottom at the right.",
    calculating:
        "Cross-section of an electric arc furnace with the three graphite electrodes switched on and the arc flickering while the balance is being calculated.",
    done: "Cross-section of an electric arc furnace. Three glowing graphite electrodes pass through the roof into a cylindrical shell. Below it, a wider hearth with a sloped bottom holds slag on top of liquid steel. Steel is tapped from the bottom through the EBT, the eccentric bottom tapping hole.",
};

const CAPTION: Record<FurnaceStatus, string> = {
    idle: "Schematic cross-section of the furnace, waiting for a calculation.",
    calculating: "Calculating the mass balance…",
    done: "Schematic cross-section. Arrow thickness shows the amount. Inputs enter from the left and outputs leave on the right. Steel is tapped from the bottom through the EBT (eccentric bottom tapping), and slag leaves through the side.",
};

function buildArrows(view: FurnaceView, flows: FurnaceFlows) {
    const { unit, flows: layout } = VIEWS[view];
    return layout.flatMap(([id, slot]) => {
        const value = flows[id];
        if (value === undefined) return [];
        const g = SLOTS[slot];
        const w = g.width ?? widthFor(value);
        const { points, headHalf } = arrowShape(g, w);
        return [
            {
                id,
                points,
                fill: FLOWS[id].fill,
                dot: FLOWS[id].dot,
                label: FLOWS[id].label,
                value: `${value.toFixed(1)} ${unit}`,
                style: labelPosition(slot, g, w, headHalf),
            },
        ];
    });
}

type FurnaceDiagramProps = {
    /** Balance to display once calculated. Defaults to "mass". */
    view?: FurnaceView;
    className?: string;
} & (
        | { status: "idle" | "calculating"; flows?: undefined }
        /** Value per flow: tonnes in the "mass" view, MWh in the "energy" view. A missing flow is not drawn. */
        | { status: "done"; flows: FurnaceFlows }
    );

/** Flows fade in after the bath has started to fill. Needs tw-animate-css (shadcn installs it). */
// The fill mode is set as an arbitrary property because tailwind-merge (inside `cn`)
// would read `fill-mode-*` as an SVG fill colour and drop the arrow colour.
const REVEAL =
    "animate-in fade-in delay-300 duration-500 [animation-fill-mode:backwards] motion-reduce:animate-none";

/**
 * State changes are animated with CSS transitions, so the parent only needs to
 * switch `status`: "idle" → "calculating" when the request starts and "done"
 * when the result arrives. Going back to "calculating" from "done" (a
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
                        <li key={a.id} className="flex items-center gap-2 text-sm">
                            <span aria-hidden="true" className={cn("size-3 shrink-0 rounded-sm", a.dot)} />
                            <span className="text-foreground-soft">{a.label}</span>
                            <span className="ml-auto font-mono font-semibold text-foreground">{a.value}</span>
                        </li>
                    ))}
                </ul>
            )}

            <figcaption
                aria-live="polite"
                className="flex items-center gap-2 text-sm text-muted-foreground"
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
import type { CSSProperties } from "react";

import { formatNumber } from "@/lib/format";

import type { FlowId, FurnaceFlows, FurnaceView } from "./types";

type Slot = "in1" | "in2" | "in3" | "in4" | "top" | "steel" | "slag";

type Geometry = { x1: number; y1: number; x2: number; y2: number; width?: number };

/** SVG viewBox size, in the units used by every coordinate below. */
export const VW = 760;
export const VH = 530;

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
    iron_oxidation: { label: "Iron oxidation", fill: "fill-flow-oxygen", dot: "bg-flow-oxygen" },
    carbon_burning: { label: "Carbon burning", fill: "fill-flow-scrap", dot: "bg-flow-scrap" },
    smp_oxidation: { label: "Si, Mn and P oxidation", fill: "fill-flow-lime", dot: "bg-flow-lime" },
    steel: { label: "Liquid steel", fill: "fill-flow-steel", dot: "bg-flow-steel" },
    slag: { label: "Slag", fill: "fill-flow-slag", dot: "bg-flow-slag" },
};

const KG_PER_T = 1000;

/**
 * A flow of a view: its id, the slot it occupies and, optionally, "kg" to show it in kilograms.
 * Values always arrive in the unit of the view. Only the label changes, so the arrow widths
 * stay on one scale.
 */
type Layout = [FlowId, Slot, display?: "kg"];

/** Flows shown in each view. In the mass view only the charge and the steel are in tonnes. */
const VIEWS: Record<FurnaceView, { unit: string; flows: Layout[] }> = {
    mass: {
        unit: "t",
        flows: [
            ["scrap", "in1"],
            ["lime", "in2", "kg"],
            ["oxygen", "in3", "kg"],
            ["carbon", "in4", "kg"],
            ["slag", "slag", "kg"],
            ["steel", "steel"],
        ],
    },
    energy: {
        unit: "MWh",
        flows: [
            ["electricity", "top"],
            ["iron_oxidation", "in2"],
            ["carbon_burning", "in3"],
            ["smp_oxidation", "in4"],
            ["slag", "slag"],
            ["steel", "steel"],
        ],
    },
};

/** Text next to an arrow: tonnes with one decimal, kilograms as a whole number with separators. */
function formatValue(value: number, unit: string, display?: "kg") {
    return display === "kg"
        ? `${formatNumber(value * KG_PER_T)} kg`
        : `${value.toFixed(1)} ${unit}`;
}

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

export type Arrow = {
    id: FlowId;
    /** SVG polygon points. */
    points: string;
    /** Tailwind classes for the arrow and its legend swatch. */
    fill: string;
    dot: string;
    label: string;
    value: string;
    /** Overlay label position, in percent of the viewBox. */
    style: CSSProperties;
};

/** Resolves the flows of a view into drawable arrows, skipping flows with no value. */
export function buildArrows(view: FurnaceView, flows: FurnaceFlows): Arrow[] {
    const { unit, flows: layout } = VIEWS[view];
    return layout.flatMap(([id, slot, display]) => {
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
                value: formatValue(value, unit, display),
                style: labelPosition(slot, g, w, headHalf),
            },
        ];
    });
}
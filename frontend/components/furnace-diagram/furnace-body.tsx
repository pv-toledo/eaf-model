import { useId } from "react";

import { cn } from "@/lib/utils";

import type { FurnaceStatus } from "./types";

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
export function FurnaceBody({ status, filled }: { status: FurnaceStatus; filled: boolean }) {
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
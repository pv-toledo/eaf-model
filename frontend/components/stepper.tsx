"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const SIZES = {
    default: {
        button: "size-10 sm:size-11",
        field: "w-24 sm:w-26",
        input: "h-10 px-7 text-sm sm:h-11 md:text-base",
    },
    compact: {
        button: "size-9",
        field: "w-16",
        input: "h-9 px-1 text-sm",
    },
} as const;

interface StepperProps {
    label: string;
    value: number | null;
    onChange: (value: number | null) => void;
    min: number;
    max: number;
    step: number;
    decimals?: number;
    unit?: string;
    nullable?: boolean;
    emptyLabel?: string;
    size?: keyof typeof SIZES;
}

const TYPING_PATTERN = /^\d*[.,]?\d*$/;

export function Stepper({
    label,
    value,
    onChange,
    min,
    max,
    step,
    decimals = 0,
    unit,
    nullable = false,
    emptyLabel = "—",
    size = "default",
}: StepperProps) {
    const [draft, setDraft] = useState<string | null>(null);
    const classes = SIZES[size];

    function commitValue(next: number) {
        if (nullable && next < min) {
            onChange(null);
            return;
        }
        onChange(Math.min(max, Math.max(min, Number(next.toFixed(decimals)))));
    }

    function commitDraft() {
        if (draft === null) return;
        const text = draft.trim();
        if (text === "") {
            if (nullable) onChange(null);
        } else {
            const parsed = Number(text.replace(",", "."));
            if (Number.isFinite(parsed)) commitValue(parsed);
        }
        setDraft(null);
    }

    const current = value ?? min - step;

    return (
        <div className="flex shrink-0 items-center gap-1">
            <Button
                type="button"
                variant="outline"
                size="icon"
                className={cn("rounded-lg bg-card", classes.button)}
                aria-label={`Decrease ${label}`}
                disabled={value === null || (!nullable && value <= min)}
                onClick={() => commitValue(current - step)}
            >
                <Minus />
            </Button>

            <div className={cn("relative", classes.field)}>
                <Input
                    type="text"
                    inputMode={decimals > 0 ? "decimal" : "numeric"}
                    autoComplete="off"
                    aria-label={value === null ? `${label}, no limit` : label}
                    placeholder={emptyLabel}
                    className={cn("rounded-lg bg-card text-center font-mono font-semibold", classes.input)}
                    value={draft ?? (value === null ? "" : value.toFixed(decimals))}
                    onFocus={(event) => event.target.select()}
                    onChange={(event) => {
                        if (TYPING_PATTERN.test(event.target.value)) setDraft(event.target.value);
                    }}
                    onBlur={commitDraft}
                    onKeyDown={(event) => {
                        if (event.key === "Enter") {
                            event.preventDefault();
                            commitDraft();
                        }
                        if (event.key === "Escape") setDraft(null);
                    }}
                />
                {unit && (
                    <span className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-sm text-muted-foreground">
                        {unit}
                    </span>
                )}
            </div>

            <Button
                type="button"
                variant="outline"
                size="icon"
                className={cn("rounded-lg bg-card", classes.button)}
                aria-label={`Increase ${label}`}
                disabled={value !== null && value >= max}
                onClick={() => commitValue(current + step)}
            >
                <Plus />
            </Button>
        </div>
    );
}

export function StepperRow({ hint, ...stepper }: StepperProps & { hint?: string }) {
    return (
        <div className="flex items-center justify-between gap-3 py-2 sm:py-2.5">
            <div className="flex min-w-0 flex-col leading-tight">
                <span className="text-sm font-bold sm:text-base">{stepper.label}</span>
                {hint && <span className="text-xs text-muted-foreground sm:text-sm">{hint}</span>}
            </div>
            <Stepper {...stepper} />
        </div>
    );
}
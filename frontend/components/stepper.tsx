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
    /** null means "no value" and only happens when `nullable` is set. */
    value: number | null;
    onChange: (value: number | null) => void;
    min: number;
    max: number;
    step: number;
    decimals?: number;
    unit?: string;
    /** Stepping below `min` or clearing the field sets the value to null. */
    nullable?: boolean;
    /** Shown in place of a null value. */
    emptyLabel?: string;
    size?: keyof typeof SIZES;
}

// Digits with an optional "." or "," separator; the value is validated again on commit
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
    // Text being typed while the field is focused. null means "show the committed value".
    const [draft, setDraft] = useState<string | null>(null);
    const classes = SIZES[size];

    // Rounding avoids float drift such as 2.1 + 0.1 = 2.2 (and 2.2000000000000002)
    function commitValue(next: number) {
        if (nullable && next < min) {
            onChange(null);
            return;
        }
        onChange(Math.min(max, Math.max(min, Number(next.toFixed(decimals)))));
    }

    // Unparsable text is discarded and the last valid value stays. Empty text clears a nullable field.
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

    // A null value sits one step below the minimum, so "+" from null lands on the minimum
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
                        // Enter confirms the value instead of submitting the whole form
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
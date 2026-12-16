"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface StepperProps {
    label: string;
    value: number;
    onChange: (value: number) => void;
    min: number;
    max: number;
    step: number;
    decimals?: number;
    unit?: string;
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
}: StepperProps) {
    // Text being typed while the field is focused. null means "show the committed value".
    const [draft, setDraft] = useState<string | null>(null);

    // Rounding avoids float drift such as 2.1 + 0.1 = 2.2 (and 2.2000000000000002)
    function commitValue(next: number) {
        onChange(Math.min(max, Math.max(min, Number(next.toFixed(decimals)))));
    }

    // Empty or unparsable text is discarded and the last valid value stays
    function commitDraft() {
        if (draft === null) return;
        const parsed = Number(draft.replace(",", "."));
        if (draft !== "" && Number.isFinite(parsed)) commitValue(parsed);
        setDraft(null);
    }

    return (
        <div className="flex shrink-0 items-center gap-1">
            <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-11 rounded-lg bg-card"
                aria-label={`Decrease ${label}`}
                disabled={value <= min}
                onClick={() => commitValue(value - step)}
            >
                <Minus />
            </Button>

            <div className="relative w-26">
                <Input
                    type="text"
                    inputMode={decimals > 0 ? "decimal" : "numeric"}
                    autoComplete="off"
                    aria-label={label}
                    className="h-11 rounded-lg bg-card px-7 text-center font-mono text-base font-semibold md:text-base"
                    value={draft ?? value.toFixed(decimals)}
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
                className="size-11 rounded-lg bg-card"
                aria-label={`Increase ${label}`}
                disabled={value >= max}
                onClick={() => commitValue(value + step)}
            >
                <Plus />
            </Button>
        </div>
    );
}

export function StepperRow({ hint, ...stepper }: StepperProps & { hint?: string }) {
    return (
        <div className="flex items-center justify-between gap-3 py-2.5">
            <div className="flex min-w-0 flex-col leading-tight">
                <span className="text-base font-bold">{stepper.label}</span>
                {hint && <span className="text-sm text-muted-foreground">{hint}</span>}
            </div>
            <Stepper {...stepper} />
        </div>
    );
}
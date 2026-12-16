"use client";

import { useController, useFormContext } from "react-hook-form";

import { StepHeader } from "@/components/step-header";
import { StepperRow } from "@/components/stepper";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import type { FurnaceFormValues } from "@/lib/furnace-form-schema";
import { FURNACE_SETTINGS, SETTING_NAMES, type FurnaceSettingName } from "@/lib/furnace-settings";

function SettingRow({ name }: { name: FurnaceSettingName }) {
    const { control } = useFormContext<FurnaceFormValues>();
    const { field } = useController({ name, control });
    const { label, hint, unit, min, max, step, decimals } = FURNACE_SETTINGS[name];

    return (
        <StepperRow
            label={label}
            hint={hint}
            unit={unit}
            min={min}
            max={max}
            step={step}
            decimals={decimals}
            value={field.value}
            onChange={field.onChange}
        />
    );
}

export function FurnaceSettingsCard() {
    const { resetField } = useFormContext<FurnaceFormValues>();

    return (
        <Card className="gap-0 rounded-2xl">
            <StepHeader
                step={1}
                title="Furnace settings"
                description="Optional. Defaults are typical values."
            />

            <CardContent className="flex flex-col divide-y">
                {SETTING_NAMES.map((name) => (
                    <SettingRow key={name} name={name} />
                ))}
            </CardContent>

            <CardFooter>
                {/* Resets only these fields, so the rest of the form (the mix) is untouched */}
                <Button
                    type="button"
                    variant="ghost"
                    className="-ml-2.5 font-bold"
                    onClick={() => SETTING_NAMES.forEach((name) => resetField(name))}
                >
                    Reset to defaults
                </Button>
            </CardFooter>
        </Card>
    );
}
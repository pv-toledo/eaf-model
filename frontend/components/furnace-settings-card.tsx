"use client";

import { useController, useFormContext } from "react-hook-form";

import { StepperRow } from "@/components/stepper";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { FurnaceFormValues } from "@/lib/furnace-form-schema";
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
            <CardHeader>
                <div className="flex items-center gap-4 border-b pb-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                        1
                    </span>
                    <div className="flex flex-col gap-0.5">
                        <CardTitle className="text-xl font-extrabold tracking-tight">
                            Furnace settings
                        </CardTitle>
                        <CardDescription>Optional. Defaults are typical values.</CardDescription>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="flex flex-col divide-y">
                {SETTING_NAMES.map((name) => (
                    <SettingRow key={name} name={name} />
                ))}
            </CardContent>

            <CardFooter>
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
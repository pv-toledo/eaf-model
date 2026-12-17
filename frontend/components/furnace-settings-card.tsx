"use client";

import { Lock } from "lucide-react";
import { useController, useFormContext, useWatch } from "react-hook-form";

import { CollapsibleStepCard } from "@/components/collapsible-step-card";
import { StepperRow } from "@/components/stepper";
import { Button } from "@/components/ui/button";
import { CardContent, CardFooter } from "@/components/ui/card";
import { FIXED_PARAMETERS } from "@/lib/fixed-parameters";
import { formatNumber } from "@/lib/format";
import type { FurnaceFormValues } from "@/lib/furnace-form-schema";
import {
    defaultFurnaceSettings,
    FURNACE_SETTINGS,
    SETTING_NAMES,
    type FurnaceSettingName,
} from "@/lib/furnace-settings";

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

/** Says whether the settings are still the typical values, so the card is clear while closed. */
function SettingsSummary() {
    const { control } = useFormContext<FurnaceFormValues>();
    const values = useWatch({ control, name: SETTING_NAMES });
    const isDefault = SETTING_NAMES.every(
        (name, index) => values[index] === defaultFurnaceSettings[name],
    );

    return isDefault ? "Optional · typical values" : "Optional · edited";
}

/** Parameters the model uses that can't be edited yet, so the user knows what else is assumed. */
function FixedParameters() {
    return (
        <section aria-labelledby="fixed-parameters" className="my-3 rounded-lg bg-muted px-3 py-2.5">
            <p id="fixed-parameters" className="flex items-center gap-1.5 text-sm font-bold">
                <Lock aria-hidden="true" className="size-4" />
                Fixed in this version
            </p>
            <p className="text-xs text-muted-foreground">
                Model defaults that can&apos;t be changed in this version
            </p>

            <dl className="mt-1.5 flex flex-col divide-y">
                {FIXED_PARAMETERS.map(({ id, label, hint, value, decimals, unit }) => (
                    <div key={id} className="flex items-start justify-between gap-3 py-1.5">
                        <dt className="text-sm">
                            {label}
                            <span className="block text-xs text-muted-foreground">{hint}</span>
                        </dt>
                        <dd className="font-mono text-sm font-semibold whitespace-nowrap">
                            {formatNumber(value, decimals)} {unit}
                        </dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}

export function FurnaceSettingsCard() {
    const { resetField } = useFormContext<FurnaceFormValues>();

    return (
        <CollapsibleStepCard step={3} title="Furnace settings" summary={<SettingsSummary />}>
            <CardContent className="flex flex-col">
                <div className="flex flex-col divide-y">
                    {SETTING_NAMES.map((name) => (
                        <SettingRow key={name} name={name} />
                    ))}
                </div>
                <FixedParameters />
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
        </CollapsibleStepCard>
    );
}
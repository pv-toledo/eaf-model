"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { createContext, useContext, useState } from "react";
import { FormProvider, useForm, type SubmitHandler } from "react-hook-form";

import type { FurnaceFlows } from "@/components/furnace-diagram";
import {
    defaultFurnaceFormValues,
    furnaceFormSchema,
    type FurnaceFormValues,
} from "@/lib/furnace-form-schema";
import { calculateMassBalance, type MassBalanceDetails } from "@/lib/mass-balance";

/** Status of the last calculation. Once it is done, it carries what the page shows. */
export type FurnaceResult =
    | { status: "idle" | "calculating"; flows?: undefined; details?: undefined }
    | { status: "done"; flows: FurnaceFlows; details: MassBalanceDetails };

const FurnaceResultContext = createContext<FurnaceResult | null>(null);

/** Status, flows and details of the last calculation, for the components inside <FurnaceForm>. */
export function useFurnaceResult() {
    const result = useContext(FurnaceResultContext);
    if (!result) throw new Error("useFurnaceResult must be used inside <FurnaceForm>");
    return result;
}

export function FurnaceForm({ children }: { children: React.ReactNode }) {
    const form = useForm<FurnaceFormValues>({
        resolver: zodResolver(furnaceFormSchema),
        defaultValues: defaultFurnaceFormValues,
    });
    const [result, setResult] = useState<FurnaceResult>({ status: "idle" });

    const onSubmit: SubmitHandler<FurnaceFormValues> = async (values) => {
        console.log(values);
        setResult({ status: "calculating" });
        try {
            setResult({ status: "done", ...(await calculateMassBalance(values)) });
        } catch (error) {
            console.error(error);
            setResult({ status: "idle" });
        }
    };

    return (
        <FormProvider {...form}>
            <FurnaceResultContext value={result}>
                <form onSubmit={form.handleSubmit(onSubmit)}>{children}</form>
            </FurnaceResultContext>
        </FormProvider>
    );
}
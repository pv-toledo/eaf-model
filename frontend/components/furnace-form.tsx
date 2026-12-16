"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { createContext, useContext, useState } from "react";
import { FormProvider, useForm, type SubmitHandler } from "react-hook-form";

import type { FurnaceDiagramState } from "@/components/furnace-diagram";
import {
    defaultFurnaceFormValues,
    furnaceFormSchema,
    type FurnaceFormValues,
} from "@/lib/furnace-form-schema";
import { calculateMassBalance } from "@/lib/mass-balance";

const FurnaceResultContext = createContext<FurnaceDiagramState | null>(null);

/** Status and flows of the last calculation, for the components inside <FurnaceForm>. */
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
    const [result, setResult] = useState<FurnaceDiagramState>({ status: "idle" });

    const onSubmit: SubmitHandler<FurnaceFormValues> = async (values) => {
        console.log(values); // Temporary: shows the payload the API will receive
        setResult({ status: "calculating" });
        try {
            setResult({ status: "done", flows: await calculateMassBalance(values) });
        } catch (error) {
            console.error(error);
            setResult({ status: "idle" }); // TODO: show the error to the user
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
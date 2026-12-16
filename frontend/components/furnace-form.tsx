"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm, type SubmitHandler } from "react-hook-form";

import {
    defaultFurnaceFormValues,
    furnaceFormSchema,
    type FurnaceFormValues,
} from "@/lib/furnace-form-schema";

export function FurnaceForm({ children }: { children: React.ReactNode }) {
    const form = useForm<FurnaceFormValues>({
        resolver: zodResolver(furnaceFormSchema),
        defaultValues: defaultFurnaceFormValues,
    });

    // Temporary: log the payload. Replace with the API call.
    const onSubmit: SubmitHandler<FurnaceFormValues> = (values) => {
        console.log(values);
    };

    return (
        <FormProvider {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>{children}</form>
        </FormProvider>
    );
}
import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface StepHeaderProps {
    step: number;
    title: string;
    description: string;
    /** Optional action shown at the end of the header, such as a button. */
    children?: React.ReactNode;
}

export function StepHeader({ step, title, description, children }: StepHeaderProps) {
    return (
        <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b pb-3">
                <div className="flex min-w-0 flex-1 basis-72 items-center gap-4">
                    {/* The step number only makes sense while the cards sit side by side (lg and up) */}
                    <span className="hidden size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground xl:flex">
                        {step}
                    </span>
                    <div className="flex flex-col gap-0.5">
                        <CardTitle className="text-lg font-extrabold tracking-tight sm:text-xl">
                            {title}
                        </CardTitle>
                        <CardDescription className="text-xs sm:text-sm">{description}</CardDescription>
                    </div>
                </div>
                {children}
            </div>
        </CardHeader>
    );
}
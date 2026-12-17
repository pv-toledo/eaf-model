import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StepBadge({ step }: { step: number }) {
    return (
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
            {step}
        </span>
    );
}

interface StepHeaderProps {
    step?: number;
    title: string;
    description: string;
    bordered?: boolean;
    children?: React.ReactNode;
}

export function StepHeader({
    step,
    title,
    description,
    bordered = true,
    children,
}: StepHeaderProps) {
    return (
        <CardHeader>
            <div
                className={cn(
                    "flex flex-wrap items-center justify-between gap-x-4 gap-y-3 pb-3",
                    bordered && "border-b",
                )}
            >
                <div className="flex min-w-0 flex-1 basis-72 items-center gap-4">
                    {step !== undefined && <StepBadge step={step} />}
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
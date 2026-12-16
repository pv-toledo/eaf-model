import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StepHeaderProps {
    /** Step number shown on large screens. Leave it out for a card that is not a step. */
    step?: number;
    title: string;
    description: string;
    /** Line under the header. Turn it off when the content starts with its own controls. */
    bordered?: boolean;
    /** Optional action shown at the end of the header, such as a button. */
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
                    {step !== undefined && (
                        <span className="hidden size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground xl:flex">
                            {step}
                        </span>
                    )}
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
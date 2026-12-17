"use client";

import { ChevronDown } from "lucide-react";

import { StepBadge } from "@/components/step-header";
import { Card } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

interface CollapsibleStepCardProps {
    step: number;
    title: string;
    /** One line under the title. It tells what is set, so the card is clear while it is closed. */
    summary: React.ReactNode;
    /** Line under the header while the card is open. Turn it off when the content has its own controls. */
    bordered?: boolean;
    /** The content of the card, such as <CardContent> and <CardFooter>. */
    children: React.ReactNode;
}

/** A step card that starts closed. Its content is only mounted while the card is open. */
export function CollapsibleStepCard({
    step,
    title,
    summary,
    bordered = true,
    children,
}: CollapsibleStepCardProps) {
    return (
        <Card className="gap-0 rounded-2xl">
            <Collapsible>
                <div className="px-4">
                    <CollapsibleTrigger
                        className={cn(
                            "group flex w-full items-center gap-4 rounded-lg text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 data-panel-open:pb-3",
                            bordered && "data-panel-open:border-b",
                        )}
                    >
                        <StepBadge step={step} />
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className="text-lg font-extrabold tracking-tight sm:text-xl">{title}</span>
                            <span className="truncate text-xs text-muted-foreground sm:text-sm">{summary}</span>
                        </span>
                        <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-data-panel-open:rotate-180" />
                    </CollapsibleTrigger>
                </div>

                <CollapsibleContent>{children}</CollapsibleContent>
            </Collapsible>
        </Card>
    );
}
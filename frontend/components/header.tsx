"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Image from "next/image";

const NAV_ITEMS = [{ href: "/", label: "Learn" }];

export default function Header() {
    const pathname = usePathname();

    return (
        <header className="flex h-16 w-full shrink-0 items-center border-b bg-card px-4 sm:px-6 lg:h-20 lg:px-10">
            <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4">
                <Link
                    href="/"
                    className="flex items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <Image src="../icon.svg" alt="" width="9" height={9} className="h-9 w-9 sm:h-11 sm:w-11" />
                    <span className="flex flex-col leading-tight">
                        <span className="text-lg font-extrabold tracking-tight text-foreground">
                            EAF Optimizer
                        </span>
                        <span className="hidden text-sm text-muted-foreground md:block">
                            Learn how an electric arc furnace works
                        </span>
                    </span>
                </Link>

                <nav aria-label="Main" className="flex items-center gap-2">
                    {NAV_ITEMS.map(({ href, label }) => {
                        const active = pathname === href;
                        return (
                            <Link
                                key={href}
                                href={href}
                                aria-current={active ? "page" : undefined}
                                className={cn(
                                    buttonVariants({ variant: active ? "default" : "ghost" }),
                                    "h-9 sm:h-11 rounded-lg px-4 font-bold",
                                )}
                            >
                                {label}
                            </Link>
                        );
                    })}

                    <span
                        aria-disabled="true"
                        className="hidden h-11 items-center gap-2 rounded-lg border bg-card px-3.5 text-sm font-bold text-muted-foreground sm:inline-flex"
                    >
                        Optimizer
                        <span className="rounded-full bg-warning px-2 py-0.5 text-[11px] font-bold text-warning-foreground">
                            Soon
                        </span>
                    </span>
                </nav>
            </div>
        </header>
    );
}
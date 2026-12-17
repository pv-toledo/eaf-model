"use client";

import { Suspense, use, useState } from "react";

import { Button } from "@/components/ui/button";
import type { Scrap } from "@/lib/api/types";
import { formatNumber } from "@/lib/format";
import { loadScrapCatalog, resetScrapCatalog } from "@/lib/scrap-catalog";
import { cn } from "@/lib/utils";

type CompositionKey = keyof Scrap["composition_pct"];

const ELEMENTS: { key: CompositionKey; symbol: string }[] = [
    { key: "fe", symbol: "Fe" },
    { key: "c", symbol: "C" },
    { key: "si", symbol: "Si" },
    { key: "mn", symbol: "Mn" },
    { key: "p", symbol: "P" },
    { key: "s", symbol: "S" },
];

const OXIDES: { key: CompositionKey; symbol: string }[] = [
    { key: "feo", symbol: "FeO" },
    { key: "sio2", symbol: "SiO₂" },
    { key: "al2o3", symbol: "Al₂O₃" },
    { key: "cao", symbol: "CaO" },
    { key: "mgo", symbol: "MgO" },
];

interface CompositionGroupProps {
    title: string;
    entries: { key: CompositionKey; symbol: string }[];
    composition: Scrap["composition_pct"];
    wideColumns: string;
}

function CompositionGroup({ title, entries, composition, wideColumns }: CompositionGroupProps) {
    return (
        <div>
            <p className="text-xs text-muted-foreground">{title}</p>
            <dl className={cn("mt-1 grid grid-cols-3 gap-y-2 text-center", wideColumns)}>
                {entries.map(({ key, symbol }) => (
                    <div key={key} className="flex flex-col-reverse">
                        <dt className="text-xs text-muted-foreground">{symbol}</dt>
                        <dd className="font-mono text-sm font-semibold">{formatNumber(composition[key], 2)}</dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}

function MetallicYield({ pct }: { pct: number }) {
    return (
        <div>
            <div className="flex items-baseline justify-between text-sm">
                <span>Metallic yield</span>
                <span className="font-mono font-semibold">{formatNumber(pct, 1)} %</span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-card">
                <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
                Share of the material that becomes liquid steel.
            </p>
        </div>
    );
}

function Composition({ scrapId }: { scrapId: string }) {
    const [, setRetries] = useState(0);
    const catalog = use(loadScrapCatalog());
    const scrap = catalog.ok ? catalog.scraps.find((item) => item.id === scrapId) : undefined;

    if (!catalog.ok) {
        return (
            <div className="flex items-center justify-between gap-3">
                <p className="text-sm">Couldn&apos;t load the composition.</p>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                        resetScrapCatalog();
                        setRetries((count) => count + 1);
                    }}
                >
                    Try again
                </Button>
            </div>
        );
    }
    if (!scrap) return <p className="text-sm">No composition for this material.</p>;

    return (
        <div className="flex flex-col gap-3">
            <CompositionGroup
                title="Elements, wt.%"
                entries={ELEMENTS}
                composition={scrap.composition_pct}
                wideColumns="@sm:grid-cols-6"
            />
            <CompositionGroup
                title="Oxides, wt.%"
                entries={OXIDES}
                composition={scrap.composition_pct}
                wideColumns="@sm:grid-cols-5"
            />
            <MetallicYield pct={scrap.metallic_yield_pct} />
        </div>
    );
}

export function ScrapComposition({ scrapId }: { scrapId: string }) {
    return (
        <div className="mb-2 rounded-lg bg-muted px-3 py-2.5">
            <Suspense fallback={<p className="text-sm text-muted-foreground">Loading composition…</p>}>
                <Composition scrapId={scrapId} />
            </Suspense>
        </div>
    );
}
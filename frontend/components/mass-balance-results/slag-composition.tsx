import { ResultSection } from "@/components/mass-balance-results/result-section";
import { formatNumber } from "@/lib/format";
import type { MassBalanceDetails, SlagOxide } from "@/lib/mass-balance";

const OXIDES = {
    cao: { label: "CaO", swatch: "bg-chart-1" },
    feo: { label: "FeO", swatch: "bg-chart-3" },
    sio2: { label: "SiO₂", swatch: "bg-chart-2" },
    mno: { label: "MnO", swatch: "bg-flow-slag" },
    mgo: { label: "MgO", swatch: "bg-chart-4" },
    al2o3: { label: "Al₂O₃", swatch: "bg-flow-lime" },
    p2o5: { label: "P₂O₅", swatch: "bg-flow-electricity" },
} as const satisfies Record<SlagOxide, { label: string; swatch: string }>;

export function SlagComposition({ oxides }: { oxides: MassBalanceDetails["slagOxidesPct"] }) {
    return (
        <ResultSection
            title="Slag composition"
            description="Oxides in slag, in wt.%."
        >
            <div aria-hidden className="flex h-5 gap-0.5">
                {oxides.map(({ oxide, pct }) => (
                    <div
                        key={oxide}
                        className={`min-w-0.5 basis-0 rounded-xs ${OXIDES[oxide].swatch}`}
                        style={{ flexGrow: pct }}
                    />
                ))}
            </div>

            <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs @lg:grid-cols-4 @3xl:grid-cols-7">
                {oxides.map(({ oxide, pct }) => (
                    <li key={oxide} className="flex items-center gap-1.5">
                        <span className={`size-2.5 shrink-0 rounded-xs ${OXIDES[oxide].swatch}`} />
                        {OXIDES[oxide].label}
                        <span className="font-mono text-muted-foreground">{formatNumber(pct, 1)}%</span>
                    </li>
                ))}
            </ul>
        </ResultSection>
    );
}
import { ResultSection } from "@/components/mass-balance-results/result-section";
import { formatNumber } from "@/lib/format";
import type { MainKpis as MainKpisData } from "@/lib/mass-balance";

const KPIS = [
    { key: "metallicYieldPct", label: "Metallic yield", unit: "%" },
    { key: "oxygenUsageNm3PerT", label: "Oxygen usage", unit: "Nm³/t" },
    { key: "slagKgPerT", label: "Slag", unit: "kg/t" },
] as const satisfies readonly { key: keyof MainKpisData; label: string; unit: string }[];

export function MainKpis({ kpis }: { kpis: MainKpisData }) {
    return (
        <ResultSection title="Main KPI">
            <dl className="grid grid-cols-[1fr_auto_auto] gap-x-1 gap-y-1.5 @lg:grid-cols-3 @lg:gap-3">
                {KPIS.map(({ key, label, unit }) => (
                    <div
                        key={key}
                        className="col-span-3 grid grid-cols-subgrid items-baseline rounded-lg bg-muted px-3 py-2.5 @lg:col-span-1 @lg:block @lg:p-3"
                    >
                        <dt className="text-xs text-muted-foreground">{label}</dt>
                        <dd className="contents @lg:block">
                            <span className="text-right font-mono text-xl font-medium tabular-nums @lg:text-2xl">
                                {formatNumber(kpis[key], 1)}
                            </span>
                            <span className="font-mono text-xs text-muted-foreground @lg:ml-1">{unit}</span>
                        </dd>
                    </div>
                ))}
            </dl>
        </ResultSection>
    );
}
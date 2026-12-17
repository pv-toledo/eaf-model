import { ResultSection } from "@/components/mass-balance-results/result-section";
import { formatNumber } from "@/lib/format";
import type {
    BathPct,
    Compound,
    MassBalanceDetails,
    Reaction,
    ReactionElement,
} from "@/lib/mass-balance";
import { cn } from "@/lib/utils";

const ELEMENTS = {
    c: { name: "Carbon", symbol: "C" },
    si: { name: "Silicon", symbol: "Si" },
    mn: { name: "Manganese", symbol: "Mn" },
    p: { name: "Phosphorus", symbol: "P" },
    fe: { name: "Iron", symbol: "Fe" },
} as const satisfies Record<ReactionElement, { name: string; symbol: string }>;

const COMPOUNDS = {
    co: "CO",
    co2: "CO₂",
    sio2: "SiO₂",
    mno: "MnO",
    p2o5: "P₂O₅",
    feo: "FeO",
} as const satisfies Record<Compound, string>;

const SULFUR_NOTE = "Composition not adjusted in primary refining";

type RefiningReactionsProps = Pick<
    MassBalanceDetails,
    "reactions" | "sulfurBathPct" | "totalOxygenNm3"
>;

function BathChange({ bathPct }: { bathPct: BathPct }) {
    return (
        <span className="font-mono tabular-nums">
            {formatNumber(bathPct.before, 3)} → {formatNumber(bathPct.after, 3)}
        </span>
    );
}

/** Fills as much of the bar as the share of the element that was oxidized. */
function OxidizedBar({ reaction, className }: { reaction: Reaction; className?: string }) {
    const share = Math.min(Math.max(reaction.oxidizedKg / reaction.chargedKg, 0), 1);

    return (
        <div className={cn("h-2 overflow-hidden rounded-full", className)}>
            <div className="h-full bg-chart-2" style={{ width: `${share * 100}%` }} />
        </div>
    );
}

function OxidizedAmount({ reaction }: { reaction: Reaction }) {
    return (
        <span className="font-mono tabular-nums">
            {formatNumber(reaction.oxidizedKg)} of {formatNumber(reaction.chargedKg)} kg
        </span>
    );
}

function Products({ reaction }: { reaction: Reaction }) {
    return (
        <div>
            {reaction.products.map(({ compound, massKg }) => (
                <div key={compound}>
                    {COMPOUNDS[compound]}{" "}
                    <span className="font-mono tabular-nums">{formatNumber(massKg)} kg</span>
                </div>
            ))}
        </div>
    );
}

/** Wide: one table row per element. */
function ReactionsTable({ reactions, sulfurBathPct, totalOxygenNm3 }: RefiningReactionsProps) {
    return (
        <table className="hidden w-full table-fixed text-sm @2xl:table">
            <thead className="text-xs text-muted-foreground">
                <tr>
                    <th className="w-1/5 py-1.5 text-left font-normal">Element</th>
                    <th className="w-1/4 py-1.5 text-left font-normal">Oxidized</th>
                    <th className="w-1/5 py-1.5 text-left font-normal">Bath, % before → after</th>
                    <th className="w-1/5 py-1.5 text-left font-normal">Formed</th>
                    <th className="py-1.5 text-right font-normal">Oxygen</th>
                </tr>
            </thead>
            <tbody className="[&>tr]:border-t [&>tr>td]:py-2 [&>tr>td]:align-middle">
                {reactions.map((reaction) => (
                    <tr key={reaction.element}>
                        <td>
                            {ELEMENTS[reaction.element].name}{" "}
                            <span className="font-mono text-xs text-muted-foreground">
                                {ELEMENTS[reaction.element].symbol}
                            </span>
                        </td>
                        <td className="pr-6">
                            <OxidizedBar reaction={reaction} className="mb-1 bg-muted" />
                            <OxidizedAmount reaction={reaction} />
                        </td>
                        <td>
                            {reaction.bathPct ? (
                                <BathChange bathPct={reaction.bathPct} />
                            ) : (
                                <span className="text-muted-foreground">—</span>
                            )}
                        </td>
                        <td>
                            <Products reaction={reaction} />
                        </td>
                        <td className="text-right font-mono tabular-nums">
                            {formatNumber(reaction.oxygenNm3)} Nm³
                        </td>
                    </tr>
                ))}
                <tr className="text-muted-foreground">
                    <td>
                        Sulfur <span className="font-mono text-xs">S</span>
                    </td>
                    <td colSpan={2}>
                        <div className="text-xs">{SULFUR_NOTE}</div>
                        <BathChange bathPct={sulfurBathPct} />
                    </td>
                    <td>—</td>
                    <td className="text-right">—</td>
                </tr>
            </tbody>
            <tfoot>
                <tr className="border-t font-medium [&>td]:py-2">
                    <td colSpan={4}>Total oxygen for refining</td>
                    <td className="text-right font-mono tabular-nums">{formatNumber(totalOxygenNm3)} Nm³</td>
                </tr>
            </tfoot>
        </table>
    );
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="flex justify-between gap-2 py-1 text-sm">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-right">{children}</dd>
        </div>
    );
}

function ReactionCards({ reactions, sulfurBathPct, totalOxygenNm3 }: RefiningReactionsProps) {
    return (
        <div className="flex flex-col gap-2 @2xl:hidden">
            {reactions.map((reaction) => (
                <article key={reaction.element} className="rounded-lg bg-muted p-3">
                    <h4 className="text-sm font-medium">
                        {ELEMENTS[reaction.element].name}{" "}
                        <span className="font-mono text-xs text-muted-foreground">
                            {ELEMENTS[reaction.element].symbol}
                        </span>
                    </h4>
                    <OxidizedBar reaction={reaction} className="my-1.5 bg-card" />
                    <dl>
                        <Detail label="Oxidized">
                            <OxidizedAmount reaction={reaction} />
                        </Detail>
                        {reaction.bathPct && (
                            <Detail label="Bath, % before → after">
                                <BathChange bathPct={reaction.bathPct} />
                            </Detail>
                        )}
                        <Detail label="Formed">
                            <Products reaction={reaction} />
                        </Detail>
                        <Detail label="Oxygen">
                            <span className="font-mono tabular-nums">
                                {formatNumber(reaction.oxygenNm3)} Nm³
                            </span>
                        </Detail>
                    </dl>
                </article>
            ))}

            <article className="rounded-lg bg-muted p-3 text-muted-foreground">
                <h4 className="text-sm font-medium">
                    Sulfur <span className="font-mono text-xs">S</span>
                </h4>
                <p className="text-xs">{SULFUR_NOTE}</p>
                <dl>
                    <Detail label="Bath, % before → after">
                        <BathChange bathPct={sulfurBathPct} />
                    </Detail>
                </dl>
            </article>

            <p className="flex justify-between gap-2 border-t pt-2 text-sm font-medium">
                Total oxygen for refining
                <span className="font-mono tabular-nums">{formatNumber(totalOxygenNm3)} Nm³</span>
            </p>
        </div>
    );
}

export function RefiningReactions(props: RefiningReactionsProps) {
    return (
        <ResultSection
            title="Primary refining reactions"
            description="Oxygen oxidizes elements in steel, which goes to the slag, or into gas."
        >
            <ReactionsTable {...props} />
            <ReactionCards {...props} />
        </ResultSection>
    );
}
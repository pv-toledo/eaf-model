
import type { MassBalanceDetails } from "@/lib/mass-balance";
import { MainKpis } from "./main-kpis";
import { RefiningReactions } from "./refining-reactions";
import { SlagComposition } from "./slag-composition";


export function MassBalanceResults({ details }: { details: MassBalanceDetails }) {
    return (
        <div className="@container mt-3 flex flex-col gap-6 border-t pt-5">
            <MainKpis kpis={details.kpis} />
            <RefiningReactions
                reactions={details.reactions}
                sulfurBathPct={details.sulfurBathPct}
                totalOxygenNm3={details.totalOxygenNm3}
            />
            <SlagComposition oxides={details.slagOxidesPct} />
        </div>
    );
}
import { z } from "zod";

import { apiFetch } from "@/lib/api/client";
import type { Scrap } from "@/lib/api/types";

const scrapsSchema: z.ZodType<Scrap[]> = z.array(
    z.object({
        id: z.string(),
        name: z.string(),
        price_usd_per_t: z.number(),
        metallic_yield_pct: z.number(),
        composition_pct: z.object({
            fe: z.number(),
            c: z.number(),
            si: z.number(),
            mn: z.number(),
            p: z.number(),
            s: z.number(),
            cao: z.number(),
            sio2: z.number(),
            al2o3: z.number(),
            mgo: z.number(),
            feo: z.number(),
        }),
    }),
);

export function requestScraps() {
    return apiFetch("/scraps", { schema: scrapsSchema });
}
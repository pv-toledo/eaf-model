import { requestScraps } from "@/lib/api/scraps";
import type { Scrap } from "@/lib/api/types";

export type ScrapCatalog = { ok: true; scraps: Scrap[] } | { ok: false };

let catalog: Promise<ScrapCatalog> | undefined;

export function loadScrapCatalog() {
    catalog ??= requestScraps().then(
        (scraps): ScrapCatalog => ({ ok: true, scraps }),
        (error): ScrapCatalog => {
            console.error(error);
            return { ok: false };
        },
    );
    return catalog;
}

export function resetScrapCatalog() {
    catalog = undefined;
}
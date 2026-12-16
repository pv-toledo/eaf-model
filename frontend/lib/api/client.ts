import type { ZodType } from "zod";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

/** Abort a request that takes longer than this. Covers a cold start on a free Render instance. */
const TIMEOUT_MS = 90_000;

export class ApiError extends Error {
    constructor(
        readonly status: number,
        readonly detail?: unknown,
    ) {
        super(`Request failed with status ${status}`);
        this.name = "ApiError";
    }
}

interface ApiFetchOptions<T> {
    method?: "GET" | "POST";
    body?: unknown;
    /** Validates the response at runtime and gives `apiFetch` its return type. */
    schema: ZodType<T>;
    signal?: AbortSignal;
}

export async function apiFetch<T>(
    path: string,
    { method = "GET", body, schema, signal = AbortSignal.timeout(TIMEOUT_MS) }: ApiFetchOptions<T>,
): Promise<T> {
    if (!BASE_URL) throw new Error("NEXT_PUBLIC_API_URL is not set");

    const response = await fetch(`${BASE_URL}${path}`, {
        method,
        headers: body === undefined ? undefined : { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal,
    });

    if (!response.ok) {
        throw new ApiError(response.status, await response.json().catch(() => undefined));
    }
    return schema.parse(await response.json());
}
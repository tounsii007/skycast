// Shared contracts for the same-origin /api/* routes, so every route handler and
// every client fetch speaks ONE error shape and a typed success/error union —
// instead of ad-hoc `{ error: string }` literals + loose `r.json() as T` casts
// scattered across server and client.

/** The JSON body every /api/* route returns on failure. */
export interface ErrorResponse {
  error: string;
}

/** A rate-limited (HTTP 429) error: also carries how long to back off (seconds). */
export interface RateLimitedResponse extends ErrorResponse {
  retryAfter?: number;
}

/** A route's JSON body is either the success payload `T` or a typed error. */
export type ApiResult<T> = T | ErrorResponse;

/** Runtime guard: is this parsed JSON the shared error envelope? Lets a client
 *  narrow `ApiResult<T>` before using the success fields. */
export function isErrorResponse(v: unknown): v is ErrorResponse {
  return (
    typeof v === "object" &&
    v !== null &&
    typeof (v as { error?: unknown }).error === "string"
  );
}

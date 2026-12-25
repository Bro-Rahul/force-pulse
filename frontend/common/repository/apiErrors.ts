
/** Thrown for every failed request: non-2xx responses and network failures (status 0). */
export class ApiError extends Error {
    readonly status: number;
    readonly code: string;
    /** Field-level validation messages, keyed by field name (VALIDATION_ERROR only). */
    readonly fieldErrors: Record<string, string>;

    constructor(status: number, code: string, message: string, fieldErrors: Record<string, string> = {}) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.code = code;
        this.fieldErrors = fieldErrors;
    }
}

/** For `.catch()` on a request whose 404 is an answer, not a failure. */
export function nullIfNotFound(err: unknown): null {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
}

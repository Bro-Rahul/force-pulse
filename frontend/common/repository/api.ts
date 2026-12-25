import { ApiErrorBody, HttpMethod, QueryValue } from "@/common/types/ApiTypes";
import { ApiError } from "./apiErrors";
import { BASE_URL } from "./baseUrl";

/** Error body sent by the backend's @RestControllerAdvice handlers (dto/common/ApiErrors.java). */


export type RequestOptions = Omit<RequestInit, "method" | "body"> & {
    /** Backend JWT. Sent as `Authorization: Bearer <token>`. */
    token?: string;
    /** Appended as a query string; null/undefined values are skipped. */
    query?: Record<string, QueryValue>;
};

const buildUrl = (path: string, query?: Record<string, QueryValue>) => {
    const url = `${BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
    if (!query) return url;

    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
        if (value !== undefined && value !== null) params.append(key, String(value));
    }
    const qs = params.toString();
    return qs ? `${url}?${qs}` : url;
};

const parseBody = async (response: Response): Promise<unknown> => {
    if (response.status === 204) return undefined;
    const text = await response.text();
    if (!text) return undefined;
    const isJson = response.headers.get("content-type")?.includes("application/json");
    return isJson ? JSON.parse(text) : text;
};

const toApiError = (status: number, body: unknown, fallback: string): ApiError => {
    if (body && typeof body === "object" && "code" in body) {
        const err = body as ApiErrorBody;
        return new ApiError(status, err.code, err.message || fallback, err.errors ?? {});
    }
    return new ApiError(status, "HTTP_ERROR", typeof body === "string" && body ? body : fallback);
};

const makeRequest = async <T>(
    method: HttpMethod,
    path: string,
    body?: unknown,
    { token, query, headers, ...init }: RequestOptions = {},
): Promise<T> => {
    const finalHeaders = new Headers(headers);
    finalHeaders.set("Accept", "application/json");

    const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
    if (body !== undefined && !isFormData) finalHeaders.set("Content-Type", "application/json");
    if (token) finalHeaders.set("Authorization", `Bearer ${token}`);

    let response: Response;
    try {
        response = await fetch(buildUrl(path, query), {
            ...init,
            method,
            headers: finalHeaders,
            body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
        });
    } catch (cause) {
        throw new ApiError(0, "NETWORK_ERROR", cause instanceof Error ? cause.message : "Network request failed");
    }

    const data = await parseBody(response);
    if (!response.ok) {
        throw toApiError(response.status, data, response.statusText || `Request failed with ${response.status}`);
    }
    return data as T;
};

export const api = {
    get: <T>(path: string, options?: RequestOptions) => makeRequest<T>("GET", path, undefined, options),
    post: <T>(path: string, body?: unknown, options?: RequestOptions) => makeRequest<T>("POST", path, body, options),
    put: <T>(path: string, body?: unknown, options?: RequestOptions) => makeRequest<T>("PUT", path, body, options),
    patch: <T>(path: string, body?: unknown, options?: RequestOptions) => makeRequest<T>("PATCH", path, body, options),
    delete: <T = void>(path: string, options?: RequestOptions) => makeRequest<T>("DELETE", path, undefined, options),
};

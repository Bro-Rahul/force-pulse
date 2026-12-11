import type { ApiErrorResponse } from "@/types/api";

/**
 * Single entry point for every HTTP call to the backend.
 * Feature services (e.g. `services/tournament.service.ts`) call `http.get/post/...`.
 * Components and hooks never call `fetch` on the backend directly.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080/v1/api";

/** Thrown for any non-2xx response. `body` is the backend's ErrorResponse when it sent one. */
export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly fieldErrors?: Record<string, string>;
  readonly body?: ApiErrorResponse;

  constructor(status: number, message: string, body?: ApiErrorResponse) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = body?.code;
    this.fieldErrors = body?.errors ?? undefined;
    this.body = body;
  }
}

type QueryValue = string | number | boolean | null | undefined;

export type RequestOptions = Omit<RequestInit, "body" | "method"> & {
  /** Query string params. null/undefined values are skipped. */
  query?: Record<string, QueryValue>;
  /** JWT from the backend's /auth endpoints. Sent as `Authorization: Bearer <token>`. */
  token?: string;
};

function buildUrl(path: string, query?: RequestOptions["query"]): string {
  const url = new URL(`${API_BASE_URL.replace(/\/$/, "")}/${path.replace(/^\//, "")}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== null && value !== undefined) url.searchParams.set(key, String(value));
  }
  return url.toString();
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  { query, token, headers, ...init }: RequestOptions = {},
): Promise<T> {
  const finalHeaders = new Headers(headers);
  finalHeaders.set("Accept", "application/json");
  if (body !== undefined && !(body instanceof FormData)) {
    finalHeaders.set("Content-Type", "application/json");
  }
  if (token) finalHeaders.set("Authorization", `Bearer ${token}`);

  const response = await fetch(buildUrl(path, query), {
    ...init,
    method,
    headers: finalHeaders,
    body:
      body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
  });

  const isJson = response.headers.get("content-type")?.includes("application/json");
  const data: unknown = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const errorBody = isJson ? (data as ApiErrorResponse) : undefined;
    throw new ApiError(
      response.status,
      errorBody?.message ?? response.statusText ?? "Request failed",
      errorBody,
    );
  }

  return (response.status === 204 ? undefined : data) as T;
}

export const http = {
  get: <T>(path: string, options?: RequestOptions) => request<T>("GET", path, undefined, options),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>("POST", path, body, options),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>("PUT", path, body, options),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>("PATCH", path, body, options),
  delete: <T>(path: string, options?: RequestOptions) =>
    request<T>("DELETE", path, undefined, options),
};

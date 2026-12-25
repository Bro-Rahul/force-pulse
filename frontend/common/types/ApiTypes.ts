export type ApiErrorBody = {
    status: string;
    message: string;
    code: string;
    path: string;
    timeStamp: string;
    errors?: Record<string, string> | null;
};

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type QueryValue = string | number | boolean | null | undefined;
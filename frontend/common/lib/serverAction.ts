import { getServerSession } from "next-auth";
import { refresh } from "next/cache";
import type { ZodError } from "zod";
import { options } from "@/common/lib/auth/options";
import { isBackendTokenExpired } from "@/common/lib/auth/backendToken";
import { ApiError } from "@/common/repository/apiErrors";
import type { ActionFailure, ActionResult, FieldErrors } from "@/common/types/ActionTypes";

/** Helpers for "use server" files. Results are returned, not thrown: thrown messages are lost in production. */

export const SESSION_EXPIRED: ActionFailure = {
  ok: false,
  code: "SESSION_EXPIRED",
  message: "Your session has expired. Sign in again to continue.",
};

export const invalid = (errors: FieldErrors, message = "Check the highlighted fields"): ActionFailure => ({
  ok: false,
  code: "VALIDATION_ERROR",
  message,
  errors,
});

/** The first message for each field, keyed like the form's field names ("bidSteps.0.step"). */
export function invalidForm(error: ZodError): ActionFailure {
  const errors: FieldErrors = {};
  for (const { path, message } of error.issues) errors[path.join(".")] ??= message;
  return invalid(errors);
}

function toFailure(err: unknown): ActionFailure {
  if (!(err instanceof ApiError)) {
    return { ok: false, code: "UNKNOWN", message: "Something went wrong. Please try again." };
  }
  if (err.status === 401) return SESSION_EXPIRED;
  if (err.code === "NETWORK_ERROR") {
    return { ok: false, code: err.code, message: "Can't reach the server. Try again in a moment." };
  }
  return { ok: false, code: err.code, message: err.message, errors: err.fieldErrors };
}

type Request<T> = (token: string, userId: number) => Promise<T>;
/** A more helpful failure for some backend errors; undefined keeps the usual one. */
type Explain = (err: ApiError) => ActionFailure | undefined;

/** Calls the backend as the signed-in user, who the backend checks is allowed to do this. */
export async function callBackend<T>(request: Request<T>, explain?: Explain): Promise<ActionResult<{ data: T }>> {
  const user = (await getServerSession(options))?.user;
  if (!user?.token || isBackendTokenExpired(user.token)) return SESSION_EXPIRED;
  try {
    return { ok: true, data: await request(user.token, user.id) };
  } catch (err) {
    return (err instanceof ApiError && explain?.(err)) || toFailure(err);
  }
}

/** For changes that stay on the page: shows the new data on success. */
export async function changeBackend(request: Request<unknown>, explain?: Explain): Promise<ActionResult> {
  const result = await callBackend(request, explain);
  if (!result.ok) return result;
  refresh();
  return { ok: true };
}

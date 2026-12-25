import { useTransition } from "react";
import toast from "react-hot-toast";
import type { ActionResult } from "@/common/types/ActionTypes";

type Success<T> = Extract<T, { ok: true }>;
type Failure<T> = Extract<T, { ok: false }>;

type RunOptions<T> = {
  /** Toast shown when it works. */
  success?: string;
  onSuccess?: (result: Success<T>) => void;
  onFailure?: (result: Failure<T>) => void;
};

/** Runs a Server Action with a pending flag and toasts; `onSuccess` gets its result. */
export function useServerAction() {
  const [pending, startTransition] = useTransition();

  function run<T extends ActionResult>(
    action: () => Promise<T>,
    { success, onSuccess, onFailure }: RunOptions<T> = {},
  ) {
    startTransition(async () => {
      let result: T;
      try {
        result = await action();
      } catch {
        toast.error("Something went wrong. Please try again.");
        return;
      }
      if (result.ok) {
        if (success) toast.success(success);
        onSuccess?.(result as Success<T>);
      } else {
        toast.error(result.message);
        onFailure?.(result as Failure<T>);
      }
    });
  }

  return { pending, run };
}

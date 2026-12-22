import { useTransition } from "react";
import toast from "react-hot-toast";

type Result = { ok: true } | { ok: false; message: string };

/** Runs a Server Action with a pending flag and toasts; `onSuccess` gets its result. */
export function useTeamAction() {
  const [pending, startTransition] = useTransition();

  function run<T extends Result>(
    action: () => Promise<T>,
    {
      success,
      onSuccess,
      onFailure,
    }: {
      success?: string;
      onSuccess?: (result: Extract<T, { ok: true }>) => void;
      onFailure?: (result: Extract<T, { ok: false }>) => void;
    } = {},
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
        onSuccess?.(result as Extract<T, { ok: true }>);
      } else {
        toast.error(result.message);
        onFailure?.(result as Extract<T, { ok: false }>);
      }
    });
  }

  return { pending, run };
}

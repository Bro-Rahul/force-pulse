import { useSyncExternalStore } from "react";

function everySecond(onChange: () => void) {
  const timer = setInterval(onChange, 1000);
  return () => clearInterval(timer);
}

/** The current time in whole seconds, updated each second. Null while the server renders. */
export const useNow = () =>
  useSyncExternalStore<number | null>(everySecond, () => Math.floor(Date.now() / 1000), () => null);

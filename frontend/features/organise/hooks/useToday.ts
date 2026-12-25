import { useSyncExternalStore } from "react";
import { todayInIndia } from "@/features/tournaments/services/tournaments.service";

const subscribe = () => () => {};

/**
 * Today in India, "yyyy-mm-dd". Undefined in the prerendered page, which is built once and reused,
 * so a date read there would go stale (and Next.js refuses to prerender it).
 */
export const useToday = () => useSyncExternalStore<string | undefined>(subscribe, todayInIndia, () => undefined);

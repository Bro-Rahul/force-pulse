import type { Metadata } from "next";
import { Lineups } from "@/features/tournaments/components/live/Lineups";

export const metadata: Metadata = { title: "Lineups" };

export default function LineupsPage() {
  return <Lineups />;
}

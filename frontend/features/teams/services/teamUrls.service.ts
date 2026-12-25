import { ROUTES } from "@/common/constants/routes";
import { paramIn, withParams } from "@/common/services/searchParams.service";

export type JoinMethodType = "team-code" | "invite-code";

/** What the first card of `/teams` shows: `?action=join` for joining, and `&by=invite-code` for the second way to. */
export const readTeamAction = (params: Record<string, string | string[] | undefined>) => ({
  joining: paramIn(params.action, ["join"]) !== undefined,
  method: paramIn<JoinMethodType>(params.by, ["team-code", "invite-code"]) ?? "team-code",
});

export const createTeamUrl = ROUTES.teams.root;

export const joinTeamUrl = (method: JoinMethodType = "team-code") =>
  withParams(ROUTES.teams.root, { action: "join", by: method === "team-code" ? undefined : method });

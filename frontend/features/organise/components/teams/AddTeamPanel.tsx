import Link from "next/link";
import { CirclePlus, KeyRound } from "lucide-react";
import { SwitchLinks } from "@/common/components/SwitchLinks";
import { buttonVariants } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { addTeamUrl, type AddTeamMethodType } from "@/features/tournaments/services/tournamentUrls.service";
import { AddTeamByCodeForm } from "./AddTeamByCodeForm";
import { AddTeamForm } from "./AddTeamForm";

/** Adds an existing team or a new one. The form that isn't open stays mounted, so it keeps what was typed. */
export function AddTeamPanel({ slug, method }: { slug: string; method: AddTeamMethodType }) {
  const isNew = method === "new";

  return (
    <div className="flex flex-col gap-gutter-md border-b border-outline-variant bg-surface-container-low p-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div>
          <h3 className="type-title-md text-on-surface">Add a team</h3>
          <p className="text-label-sm text-on-surface-variant">
            {isNew
              ? "Make a team that exists only in this tournament"
              : "Ask the team admin for the code on their team page. They then manage the team and its line-up"}
          </p>
        </div>
        <Link
          href={ROUTES.tournamentDetail(slug, "teams")}
          replace
          scroll={false}
          className={buttonVariants({ variant: "outline" })}
        >
          Cancel
        </Link>
      </div>
      <SwitchLinks
        label="How to add a team"
        className="self-start bg-surface-container-lowest"
        links={[
          { href: addTeamUrl(slug, "code"), text: "By team code", icon: KeyRound, active: !isNew },
          { href: addTeamUrl(slug, "new"), text: "New team", icon: CirclePlus, active: isNew },
        ]}
      />
      <div hidden={isNew}>
        <AddTeamByCodeForm slug={slug} />
      </div>
      <div hidden={!isNew}>
        <AddTeamForm slug={slug} />
      </div>
    </div>
  );
}

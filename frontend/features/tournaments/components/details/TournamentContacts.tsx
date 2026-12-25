import { Contact, Mail, Phone } from "lucide-react";
import { CountBadge, SectionCard } from "@/common/components/SectionCard";
import { UserAvatar } from "@/common/components/UserAvatar";
import { cn } from "@/common/lib/utils";
import { formatPhone, officialRoles } from "@/features/tournaments/services/tournaments.service";
import type { TournamentOfficialType } from "@/features/tournaments/types/TournamentApiTypes";

const LINE = "flex min-w-0 items-center gap-gutter-sm text-label-sm";
const LINK = "min-w-0 rounded-sm break-all text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-primary";

/** A card for everyone who manages the tournament: who they are, what they do and how to reach them. */
export function TournamentContacts({ officials }: { officials: TournamentOfficialType[] }) {
  return (
    <SectionCard
      tinted
      title="Contact"
      icon={Contact}
      description="The people who run this tournament, and how to reach them"
      badge={<CountBadge>{officials.length === 1 ? "1 person" : `${officials.length} people`}</CountBadge>}
    >
      <ul className="grid grid-cols-1 gap-gutter-md p-gutter-lg md:grid-cols-2 lg:grid-cols-3">
        {officials.map(({ id, username, profile, email, phoneNumber, roles }) => (
          <li
            key={id}
            className="flex min-w-0 flex-col gap-gutter-md rounded-xl border border-outline-variant bg-surface-container-low p-gutter-md"
          >
            <div className="flex min-w-0 items-center gap-gutter-sm">
              <UserAvatar name={username ?? "Manager"} src={profile} className="size-12" />
              <div className="flex min-w-0 flex-col items-start gap-1">
                <p className="max-w-full truncate type-title-md text-on-surface">{username ?? "Manager"}</p>
                <p className="flex flex-wrap gap-gutter-xs">
                  {officialRoles(roles).map((role) => (
                    <span key={role} className={cn("badge", role === "Organiser" ? "badge-gold" : "badge-sport")}>
                      {role}
                    </span>
                  ))}
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-gutter-sm border-t border-outline-variant pt-gutter-md">
              {email && (
                <p className={LINE}>
                  <Mail className="size-4 shrink-0 text-on-surface-variant" aria-hidden />
                  <a href={`mailto:${email}`} className={LINK}>
                    {email}
                  </a>
                </p>
              )}
              <p className={LINE}>
                <Phone className="size-4 shrink-0 text-on-surface-variant" aria-hidden />
                {phoneNumber ? (
                  <a href={`tel:+91${phoneNumber}`} className={cn(LINK, "tabular-nums")}>
                    {formatPhone(phoneNumber)}
                  </a>
                ) : (
                  <span className="text-on-surface-variant">No phone number</span>
                )}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

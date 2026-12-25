import { CircleCheck } from "lucide-react";
import { StepPanel } from "@/features/onboarding/components/StepPanel";
import { ROUTES } from "@/common/constants/routes";
import PersonalDetailForm from "./PersonalDetailForm";
import { getServerSession } from "next-auth";
import { options } from "@/common/lib/auth/options";
import { redirect } from "next/navigation";
import { UserAvatar } from "@/common/components/UserAvatar";

export async function PersonalInfoStep() {
  const session = await getServerSession(options);
  if (!session?.user) redirect(ROUTES.login);


  return (
    <StepPanel
      title="Personal & Account Details"
      description="Your Google account is linked; confirm your display name and gender"
      badge={<span className="shrink-0 rounded-full bg-surface-variant px-2.5 py-1 type-mono text-primary">{session.user.userRole}</span>}
    >
      <div className="flex flex-col justify-between gap-gutter-md rounded-xl border border-outline-variant bg-surface-container-low p-gutter-md sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-center gap-gutter-md">

          <UserAvatar name={session.user.username} src={session.user.avatarUrl} />
          <div className="flex min-w-0 flex-col">
            <span className="text-label-sm text-on-surface-variant">Google Account</span>
            <span className="truncate text-body-md font-medium text-on-surface">{session.user.email}</span>
          </div>
        </div>
        <span className="badge badge-success gap-1 self-start px-3 py-1 sm:self-center">
          <CircleCheck className="size-3.5" aria-hidden />
          Verified via Google
        </span>
      </div>

      <PersonalDetailForm username={session.user.username} />
    </StepPanel>
  );
}

import { Copy, Share2 } from "lucide-react";
import { CopyLinkButton } from "@/common/components/CopyLinkButton";
import type { ActionResult } from "@/common/types/ActionTypes";
import { ResetTeamCodeButton } from "./ResetTeamCodeButton";

const darkButton =
  "h-9 border border-inverse-primary/25 bg-primary-container text-on-primary-container hover:bg-surface-container-lowest/10 hover:text-on-primary-container";

type TeamCodeBarProps = {
  /** "Team code" or "Entry code". */
  label: string;
  code: string;
  /** What "Share code" copies. */
  message: string;
  /** Bound Server Action that replaces the code. */
  resetAction: () => Promise<ActionResult>;
};

/** A code players join with, on a green header, for those who may share it. */
export function TeamCodeBar({ label, code, message, resetAction }: TeamCodeBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-gutter-sm pt-1">
      <p className="flex h-9 items-center gap-2.5 rounded-lg border border-inverse-primary/25 bg-primary-container px-3 text-label-sm text-on-primary-container/80">
        {label} <span className="type-mono tracking-wider text-secondary-container">{code}</span>
      </p>
      <CopyLinkButton
        link={code}
        copied={`${label} ${code} copied.`}
        variant="ghost"
        aria-label={`Copy the ${label.toLowerCase()}`}
        className={darkButton}
      >
        <Copy aria-hidden />
        Copy
      </CopyLinkButton>
      <ResetTeamCodeButton action={resetAction} className={darkButton} />
      <CopyLinkButton
        link={message}
        copied="Invite copied. Paste it to your players."
        variant="secondary"
        className="h-9"
      >
        <Share2 aria-hidden />
        Share code
      </CopyLinkButton>
    </div>
  );
}

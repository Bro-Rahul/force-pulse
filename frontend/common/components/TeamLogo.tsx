import Image from "next/image";
import { initialsOf } from "@/common/services/text.service";
import { uploadSrc } from "@/common/services/uploads.service";
import { cn } from "@/common/lib/utils";

const SIZES = {
  sm: { box: "size-10", text: "type-label", sizes: "40px" },
  default: { box: "size-14", text: "type-title-lg", sizes: "56px" },
};

type TeamLogoProps = { name: string; logo: string | null; size?: keyof typeof SIZES };

/** Square team logo, or the team's initials when it has none. */
export function TeamLogo({ name, logo, size = "default" }: TeamLogoProps) {
  const src = uploadSrc(logo);
  return (
    <div
      aria-hidden
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-outline-variant bg-primary-container font-display text-secondary-container",
        SIZES[size].box,
      )}
    >
      {/* Uploads come straight from the backend, so they skip the image optimiser. */}
      {src ? (
        <Image src={src} alt="" fill sizes={SIZES[size].sizes} unoptimized className="object-cover" />
      ) : (
        <span className={SIZES[size].text}>{initialsOf(name)}</span>
      )}
    </div>
  );
}

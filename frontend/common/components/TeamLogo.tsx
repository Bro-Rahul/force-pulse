import Image from "next/image";
import { initialsOf } from "@/common/services/text.service";
import { uploadSrc } from "@/common/services/uploads.service";
import { cn } from "@/common/lib/utils";

/** Square team logo, or the team's initials when it has none. */
export function TeamLogo({ name, logo, large }: { name: string; logo: string | null; large?: boolean }) {
  const src = uploadSrc(logo);
  return (
    <div
      aria-hidden
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-outline-variant bg-primary-container font-display text-secondary-container",
        large ? "size-24" : "size-14",
      )}
    >
      {/* Uploads come straight from the backend, so they skip the image optimiser. */}
      {src ? (
        <Image src={src} alt="" fill sizes={large ? "96px" : "56px"} unoptimized className="object-cover" />
      ) : (
        <span className={large ? "type-headline-lg" : "type-title-lg"}>{initialsOf(name)}</span>
      )}
    </div>
  );
}

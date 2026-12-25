import Image from "next/image";
import Link from "next/link";
import { cn } from "@/common/lib/utils";
import { ROUTES } from "@/common/constants/routes";
import { images } from "@/common/constants/images";

type BrandMarkProps = {
  /** "light" for light surfaces (header), "dark" for primary-green surfaces (footer). */
  tone?: "light" | "dark";
  showTagline?: boolean;
  /** Text under the wordmark. Defaults to "Tournaments & Auctions". */
  tagline?: string;
  className?: string;
};

export function BrandMark({
  tone = "light",
  showTagline = true,
  tagline = "Tournaments & Auctions",
  className,
}: BrandMarkProps) {
  return (
    <Link
      href={ROUTES.home}
      className={cn(
        "flex shrink-0 items-center gap-gutter-sm rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2",
        tone === "light" ? "focus-visible:outline-primary" : "focus-visible:outline-on-primary",
        className,
      )}
    >
      <Image
        {...images.logoImage}
        loading={tone === "light" ? "eager" : "lazy"}
        className={cn(
          "size-11 object-contain",
          tone === "dark" && "size-10 rounded-sm bg-surface-container-lowest p-0.5",
        )}
      />
      <span className="flex flex-col">
        <span
          className={cn(
            "type-headline-md leading-none",
            tone === "light" ? "text-primary" : "text-on-primary",
          )}
        >
          Force Pulse
        </span>
        {showTagline && (
          <span className="text-label-sm text-on-surface-variant">{tagline}</span>
        )}
      </span>
    </Link>
  );
}

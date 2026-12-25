import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/common/lib/utils";

type SwitchLinksProps = {
  label: string;
  links: { href: string; text: string; icon?: LucideIcon; active: boolean }[];
  className?: string;
};

/** Side-by-side switch. Its choices are links, so the one that's open stays in the URL. */
export function SwitchLinks({ label, links, className }: SwitchLinksProps) {
  return (
    <nav
      aria-label={label}
      className={cn(
        "flex w-full items-center gap-1 rounded-lg border border-outline-variant p-1 sm:w-auto",
        className,
      )}
    >
      {links.map(({ href, text, icon: Icon, active }) => (
        <Link
          key={href}
          href={href}
          replace
          scroll={false}
          aria-current={active ? "true" : undefined}
          className={cn(
            "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-center type-label transition-state focus-visible:outline-2 focus-visible:outline-primary sm:px-gutter-md sm:whitespace-nowrap",
            active
              ? "bg-primary text-on-primary"
              : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface",
          )}
        >
          {Icon && <Icon className="hidden size-4.5 shrink-0 sm:block" aria-hidden />}
          {text}
        </Link>
      ))}
    </nav>
  );
}

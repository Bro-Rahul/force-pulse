import type { CSSProperties } from "react";
import { cn } from "@/utils/cn";

type IconProps = {
  /** Material Symbols name, e.g. "sports_cricket", "gavel", "arrow_forward". */
  name: string;
  /** Size in px. Defaults to 24. */
  size?: number;
  /** Use the filled variant of the glyph. */
  filled?: boolean;
  className?: string;
  /** Accessible label. Leave unset for decorative icons (hidden from screen readers). */
  label?: string;
};

/** Material Symbols Outlined icon. Browse names at https://fonts.google.com/icons */
export function Icon({ name, size = 24, filled = false, className, label }: IconProps) {
  const style: CSSProperties = {
    fontSize: size,
    fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' 400, 'GRAD' 0, 'opsz' ${size}`,
  };
  return (
    <span
      className={cn("material-symbols-outlined", className)}
      style={style}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
    >
      {name}
    </span>
  );
}

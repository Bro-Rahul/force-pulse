import type { CSSProperties } from "react";

/** Black or white, whichever is easier to read on a "#rrggbb" colour. */
function inkOn(colour: string) {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const part = parseInt(colour.slice(start, start + 2), 16) / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  // Where WCAG contrast with black and with white is the same.
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue > 0.179 ? "black" : "white";
}

/** The organiser's colours as CSS variables, for the host screen and live layout. */
export const stageColours = ({ background, accent }: { background: string; accent: string }) =>
  ({
    "--stage": background,
    "--stage-ink": inkOn(background),
    "--stage-panel": `color-mix(in srgb, ${background} 86%, ${inkOn(background)})`,
    "--stage-accent": accent,
    "--stage-accent-ink": inkOn(accent),
  }) as CSSProperties;

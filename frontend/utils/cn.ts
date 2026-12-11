import { createCn } from "cn/config";

/**
 * Join class names and resolve Tailwind conflicts (the last one wins).
 * `cn("btn", isActive && "btn-primary")`, `cn("p-gutter-md", className)`
 *
 * The merger has to know the custom tokens from app/globals.css. If it didn't, it
 * would read `text-label-lg` as a color and drop it next to `text-on-primary`, and it
 * wouldn't let `px-gutter-md` override `px-gutter-lg`. When you add a `--text-*` or
 * `--spacing-*` token, add its name here too.
 */
export const cn = createCn({
  extend: {
    theme: {
      spacing: ["gutter-xs", "gutter-sm", "gutter-md", "gutter-lg", "gutter-xl", "section", "page-margin"],
    },
    classGroups: {
      "font-size": [
        {
          text: [
            "display-lg",
            "display-lg-mobile",
            "headline-lg",
            "headline-lg-mobile",
            "headline-md",
            "title-lg",
            "title-md",
            "body-lg",
            "body-md",
            "label-lg",
            "label-sm",
            "mono-md",
          ],
        },
      ],
    },
  },
});

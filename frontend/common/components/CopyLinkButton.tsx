"use client";

import { Button } from "@/common/components/ui/button";
import { copyLink } from "@/common/lib/copyLink";

type CopyLinkButtonProps = Omit<React.ComponentProps<typeof Button>, "onClick" | "type"> & {
  /** The link, or other short text, to copy. */
  link: string;
  /** Toast shown once it's copied. */
  copied?: string;
};

export function CopyLinkButton({ link, copied, ...button }: CopyLinkButtonProps) {
  return <Button {...button} type="button" onClick={() => copyLink(link, copied)} />;
}

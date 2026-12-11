import Image from "next/image";
import { IMAGES } from "@/constants/images";
import { cn } from "@/utils/cn";

type LogoMarkProps = {
  size?: number;
  className?: string;
};

/** Force Pulse shield mark. */
export function LogoMark({ size = 44, className }: LogoMarkProps) {
  return (
    <Image
      src={IMAGES.logoImage.image}
      alt={IMAGES.logoImage.alt}
      width={size}
      height={size}
      className={cn("object-contain shrink-0", className)}
    />
  );
}

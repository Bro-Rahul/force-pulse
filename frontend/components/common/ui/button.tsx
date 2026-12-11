// shadcn/ui Button (base-nova), restyled to Force Pulse tokens.
// variant="secondary" is the gold auction/bid button, matching `btn btn-secondary`.
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/utils/cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded border border-transparent bg-clip-padding font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container",
        outline:
          "border-outline-variant bg-surface-container-lowest text-primary hover:bg-surface-container-low aria-expanded:bg-surface-container-low",
        secondary:
          "bg-secondary-container text-on-secondary-container hover:bg-gold-accent aria-expanded:bg-gold-accent",
        ghost:
          "text-primary hover:bg-surface-container-low aria-expanded:bg-surface-container-low",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        // default matches the `btn` utility: 40px tall, 24px side padding, label-lg text.
        default:
          "h-10 gap-gutter-sm px-gutter-lg has-data-[icon=inline-end]:pr-gutter-md has-data-[icon=inline-start]:pl-gutter-md",
        xs: "h-6 gap-gutter-xs rounded-sm px-gutter-sm text-label-sm [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-gutter-xs px-gutter-md text-label-sm [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-12 gap-gutter-sm px-gutter-xl",
        icon: "size-10",
        "icon-xs": "size-6 rounded-sm [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }

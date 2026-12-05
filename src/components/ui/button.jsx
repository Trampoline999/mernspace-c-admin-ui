import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva } from "class-variance-authority";
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border bg-clip-padding text-sm font-medium whitespace-nowrap transition-[transform,background-color,border-color,color,box-shadow,filter] duration-150 ease-[var(--ease-out)] outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 cursor-pointer",
  {
    variants: {
      variant: {
        brand:
          "border-[#DC4A2E] bg-gradient-to-b from-[#FF755A] to-[#F65F42] text-white !text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.38),inset_0_-1.5px_1px_rgba(0,0,0,0.16),0_2px_6px_-1px_rgba(246,95,66,0.32),0_1px_2px_rgba(0,0,0,0.08)] hover:from-[#FF8168] hover:to-[#EA5437] active:shadow-[inset_0_1px_2px_rgba(0,0,0,0.18)]",
        default:
          "border-neutral-950 bg-gradient-to-b from-neutral-800 to-neutral-950 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-1.5px_1px_rgba(0,0,0,0.35),0_2px_6px_-1px_rgba(0,0,0,0.2),0_1px_2px_rgba(0,0,0,0.08)] hover:from-neutral-700 hover:to-neutral-900 dark:border-neutral-300 dark:from-white dark:to-neutral-200 dark:text-neutral-900 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.9),inset_0_-1.5px_1px_rgba(0,0,0,0.12),0_2px_6px_-1px_rgba(0,0,0,0.25)]",
        secondary:
          "border-neutral-200/90 bg-gradient-to-b from-white to-neutral-100/90 text-neutral-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-1px_0_rgba(0,0,0,0.05),0_1px_3px_rgba(0,0,0,0.06)] hover:from-white hover:to-neutral-100 hover:text-neutral-900 aria-expanded:bg-neutral-100 dark:border-neutral-700/80 dark:from-neutral-800 dark:to-neutral-900 dark:text-neutral-200 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),inset_0_-1px_0_rgba(0,0,0,0.3)] dark:hover:from-neutral-700 dark:hover:to-neutral-800",
        outline:
          "border-neutral-200/90 bg-gradient-to-b from-white to-neutral-50 text-neutral-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),inset_0_-1px_0_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.05)] hover:to-neutral-100 hover:text-neutral-950 aria-expanded:bg-muted dark:border-neutral-700/80 dark:from-neutral-800/80 dark:to-neutral-900 dark:text-neutral-100 dark:hover:to-neutral-800",
        success:
          "border-emerald-700 bg-gradient-to-b from-emerald-500 to-emerald-600 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),inset_0_-1.5px_1px_rgba(0,0,0,0.16),0_2px_6px_-1px_rgba(16,185,129,0.3),0_1px_2px_rgba(0,0,0,0.08)] hover:from-emerald-400 hover:to-emerald-600",
        warning:
          "border-amber-500 bg-gradient-to-b from-amber-300 to-amber-400 text-amber-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.5),inset_0_-1.5px_1px_rgba(0,0,0,0.12),0_2px_6px_-1px_rgba(245,158,11,0.28)] hover:from-amber-200 hover:to-amber-400",
        destructive:
          "border-red-700 bg-gradient-to-b from-rose-500 to-red-600 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.32),inset_0_-1.5px_1px_rgba(0,0,0,0.18),0_2px_6px_-1px_rgba(225,29,72,0.3),0_1px_2px_rgba(0,0,0,0.08)] hover:from-rose-400 hover:to-red-600 focus-visible:border-destructive/40 focus-visible:ring-destructive/20",
        ghost:
          "border-transparent hover:bg-neutral-200/60 hover:text-neutral-900 aria-expanded:bg-neutral-200/60 dark:hover:bg-neutral-800 dark:hover:text-neutral-100",
        link: "border-transparent text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-9 gap-1.5 px-3.5 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        xs: "h-6 gap-1 rounded-md px-2 text-xs in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1 rounded-lg px-3 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-10 gap-1.5 px-4.5 rounded-lg has-data-[icon=inline-end]:pr-3.5 has-data-[icon=inline-start]:pl-3.5",
        icon: "size-9",
        "icon-xs":
          "size-6 rounded-md in-data-[slot=button-group]:rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-8 rounded-lg in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-10 rounded-lg",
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
  static: isStatic = false,
  ...props
}) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(
        buttonVariants({ variant, size }),
        !isStatic && "active:not-aria-[haspopup]:scale-[0.96]",
        className
      )}
      {...props}
    />
  )
}

export { Button };

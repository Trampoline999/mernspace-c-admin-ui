import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "cn";

/**
 * BoardUI-style Input field: soft neutral fill, rounded-[10px],
 * inset 2px hover/focus rings, and crisp error tinting on `aria-invalid`.
 */
function Input({ className, type, ...props }) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 rounded-[10px] border-0 bg-neutral-100/90 dark:bg-neutral-800/80 px-3.5 py-2 text-sm text-neutral-900 dark:text-neutral-100",
        "placeholder:text-neutral-400 dark:placeholder:text-neutral-500 placeholder:transition-opacity placeholder:duration-150 focus:placeholder:opacity-0 focus:placeholder:text-transparent",
        "ring-2 ring-inset ring-transparent transition-[background-color,box-shadow,color] duration-150 ease-[var(--ease-out)] outline-none",
        "hover:not-disabled:not-focus-visible:ring-neutral-300/80 dark:hover:not-disabled:not-focus-visible:ring-neutral-700",
        "focus-visible:bg-white dark:focus-visible:bg-neutral-900 focus-visible:ring-neutral-400 dark:focus-visible:ring-neutral-500",
        "aria-invalid:bg-red-50/90 dark:aria-invalid:bg-red-950/30 aria-invalid:ring-red-400/70 aria-invalid:placeholder:text-red-400",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-neutral-100 dark:disabled:bg-neutral-800/40 disabled:text-neutral-400 dark:disabled:text-neutral-500",
        className
      )}
      {...props}
    />
  );
}

export { Input };

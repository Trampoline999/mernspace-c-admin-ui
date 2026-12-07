import React from "react";
import { cn } from "cn";

/**
 * BoardUI-style Button component.
 * Variants: "primary" | "secondary" | "ghost" | "danger"
 * Sizes:    "medium"  | "small"     | "xs"
 * Supports `leadingIcon`, `trailingIcon`, and `iconOnly` props.
 */
const styles = {
  base: [
    "inline-flex items-center justify-center gap-0.5 whitespace-nowrap overflow-hidden",
    "font-sans font-medium select-none cursor-pointer",
    "button-press-motion",
    "outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ring/50",
    "disabled:cursor-not-allowed aria-disabled:cursor-not-allowed",
  ].join(" "),

  size: {
    medium: "h-9 rounded-[10px] p-2 text-sm",
    small: "h-8 rounded-lg px-2 py-1.5 text-sm",
    xs: "h-6 rounded-sm px-2 text-xs font-semibold",
  },

  iconOnlySize: {
    medium: "",
    small: "size-8 p-0",
    xs: "size-6 p-0",
  },

  icon: {
    medium: "size-4 shrink-0",
    small: "size-4 shrink-0",
    xs: "size-3.5 shrink-0",
  },

  label: {
    medium: "inline-flex items-center justify-center gap-1.5 px-1 shrink-0",
    small: "inline-flex items-center justify-center gap-1 px-0.5 shrink-0",
    xs: "inline-flex items-center justify-center gap-1 px-0.5 shrink-0",
  },

  variant: {
    primary: [
      "bg-button-primary border border-[#DC4A2E] text-white !text-white",
      "shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_1px_2px_rgba(0,0,0,0.08)]",
      "disabled:border-neutral-300 disabled:text-neutral-400 disabled:!text-neutral-400 disabled:shadow-none",
      "dark:disabled:border-neutral-700 dark:disabled:text-neutral-500",
    ].join(" "),
    danger: [
      "bg-button-danger border border-red-700 text-white !text-white shadow-2xs",
      "disabled:border-red-200 disabled:text-red-300 disabled:shadow-none",
    ].join(" "),
    secondary: [
      "bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100",
      "border border-neutral-200 dark:border-neutral-700 shadow-2xs",
      "hover:bg-neutral-50 dark:hover:bg-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-600",
      "active:bg-neutral-100 dark:active:bg-neutral-800 active:border-neutral-400",
      "disabled:bg-neutral-50 dark:disabled:bg-neutral-900 disabled:border-neutral-200 dark:disabled:border-neutral-800 disabled:text-neutral-400 dark:disabled:text-neutral-600 disabled:shadow-none",
    ].join(" "),
    ghost: [
      "bg-rose-50 dark:bg-rose-950/40 text-[#DC4A2E] dark:text-orange-300",
      "hover:bg-rose-100 dark:hover:bg-rose-900/50 active:bg-rose-200/80",
      "disabled:bg-rose-50/50 disabled:text-rose-300 disabled:shadow-none",
    ].join(" "),
  },
};

export function Button({
  variant = "primary",
  size = "medium",
  iconOnly = false,
  leadingIcon: Leading,
  trailingIcon: Trailing,
  children,
  className,
  type = "button",
  ref,
  ...props
}) {
  return (
    <button
      ref={ref}
      type={type}
      data-slot="button"
      className={cn(
        styles.base,
        styles.size[size],
        styles.variant[variant],
        iconOnly && styles.iconOnlySize[size],
        className
      )}
      {...props}
    >
      {Leading ? (
        <Leading className={styles.icon[size]} strokeWidth={2.15} aria-hidden="true" />
      ) : null}
      {!iconOnly && children !== undefined && children !== null && (
        <span className={styles.label[size]}>{children}</span>
      )}
      {!iconOnly && Trailing ? (
        <Trailing className={styles.icon[size]} strokeWidth={2.15} aria-hidden="true" />
      ) : null}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "medium",
  iconOnly = false,
  leadingIcon: Leading,
  trailingIcon: Trailing,
  children,
  className,
  ref,
  ...props
}) {
  return (
    <a
      ref={ref}
      data-slot="button"
      className={cn(
        styles.base,
        styles.size[size],
        styles.variant[variant],
        iconOnly && styles.iconOnlySize[size],
        className
      )}
      {...props}
    >
      {Leading ? (
        <Leading className={styles.icon[size]} strokeWidth={2.15} aria-hidden="true" />
      ) : null}
      {!iconOnly && children !== undefined && children !== null && (
        <span className={styles.label[size]}>{children}</span>
      )}
      {!iconOnly && Trailing ? (
        <Trailing className={styles.icon[size]} strokeWidth={2.15} aria-hidden="true" />
      ) : null}
    </a>
  );
}

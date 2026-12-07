import React from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "cn";

const DOTS = "dots";

function range(start, end) {
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

/**
 * Builds page numbers with ellipsis gaps around the current page.
 */
function getPaginationRange(current, total, sibling = 1) {
  const totalPageNumbers = sibling * 2 + 5;
  if (totalPageNumbers >= total) return range(1, total);

  const leftSibling = Math.max(current - sibling, 1);
  const rightSibling = Math.min(current + sibling, total);
  const showLeftDots = leftSibling > 2;
  const showRightDots = rightSibling < total - 2;

  if (!showLeftDots && showRightDots) {
    return [...range(1, 3 + 2 * sibling), DOTS, total];
  }
  if (showLeftDots && !showRightDots) {
    return [1, DOTS, ...range(total - (2 + 2 * sibling), total)];
  }
  return [1, DOTS, ...range(leftSibling, rightSibling), DOTS, total];
}

/**
 * BoardUI controlled Pagination (`Previous`, page numbers, `Next`).
 * Pages are 1-based (`page` from 1 to `totalPages`).
 */
export function Pagination({
  page,
  totalPages,
  onChange,
  siblingCount = 1,
  className,
  previousLabel = "Previous",
  nextLabel = "Next",
  ariaLabel = "Pagination",
}) {
  if (totalPages <= 1) return null;

  const pages = getPaginationRange(page, totalPages, siblingCount);

  return (
    <nav
      aria-label={ariaLabel}
      className={cn("flex w-full items-center justify-between gap-2", className)}
    >
      <Button
        variant="secondary"
        size="small"
        leadingIcon={ArrowLeft}
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className="h-8 py-0 px-2 text-[13px] rounded-lg"
      >
        <span className="hidden sm:inline">{previousLabel}</span>
      </Button>

      <ul className="!m-0 !p-0 flex min-w-0 list-none items-center gap-1">
        {pages.map((item, idx) =>
          item === DOTS ? (
            <li
              key={`dots-${idx}`}
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center text-xs text-neutral-400 select-none"
            >
              …
            </li>
          ) : (
            <li key={item} className="flex items-center">
              <button
                type="button"
                aria-label={`Go to page ${item}`}
                aria-current={item === page ? "page" : undefined}
                onClick={() => onChange(item)}
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-lg text-[13px] tabular-nums cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                  item === page
                    ? "border border-neutral-200/90 dark:border-neutral-700 bg-white dark:bg-neutral-800 font-medium text-neutral-950 dark:text-white shadow-2xs"
                    : "text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800/70 hover:text-neutral-900 dark:hover:text-neutral-100"
                )}
              >
                {item}
              </button>
            </li>
          )
        )}
      </ul>

      <Button
        variant="secondary"
        size="small"
        trailingIcon={ArrowRight}
        aria-label="Next page"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className="h-8 py-0 px-2 text-[13px] rounded-lg"
      >
        <span className="hidden sm:inline">{nextLabel}</span>
      </Button>
    </nav>
  );
}

export default Pagination;

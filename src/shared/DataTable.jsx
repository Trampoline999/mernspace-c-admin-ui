import React, { useState } from "react";
import { useTable, FlexRender } from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { features } from "../components/table/data-table-features";

const getPageItems = (pageCount, currentPage) => {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, i) => i);
  }

  if (currentPage < 4) {
    return [0, 1, 2, 3, 4, "ellipsis-end", pageCount - 1];
  }

  if (currentPage >= pageCount - 4) {
    return [
      0,
      "ellipsis-start",
      pageCount - 5,
      pageCount - 4,
      pageCount - 3,
      pageCount - 2,
      pageCount - 1,
    ];
  }

  return [
    0,
    "ellipsis-start",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "ellipsis-end",
    pageCount - 1,
  ];
};

export function DataTable({
  columns = [],
  data = [],
  isLoading = false,
  emptyMessage = "No results.",
  initialPageSize = 10,
  manualPagination = false,
  manualFiltering = false,
  totalCount,
  pagination: controlledPagination,
  onPaginationChange,
}) {
  const [internalPagination, setInternalPagination] = useState({
    pageIndex: 0,
    pageSize: initialPageSize,
  });

  const isControlledPagination =
    controlledPagination !== undefined && onPaginationChange !== undefined;

  const pagination = isControlledPagination
    ? controlledPagination
    : internalPagination;

  const handlePaginationChange = isControlledPagination
    ? onPaginationChange
    : setInternalPagination;

  const table = useTable({
    features,
    data,
    columns,
    manualPagination,
    ...(manualPagination ? { rowCount: totalCount ?? data.length } : {}),
    state: {
      pagination,
    },
    onPaginationChange: handlePaginationChange,
    manualFiltering
  });

  const pageCount = Math.max(table.getPageCount?.() ?? 1, 1);
  const currentPage = table.state?.pagination?.pageIndex ?? 0;
  const pageSize = table.state?.pagination?.pageSize ?? initialPageSize;
  const totalItems = manualPagination
    ? (totalCount ?? data.length)
    : data.length;

  const startRange = totalItems === 0 ? 0 : currentPage * pageSize + 1;
  const endRange = Math.min((currentPage + 1) * pageSize, totalItems);
  const pageItems = getPageItems(pageCount, currentPage);

  return (
    <div className="overflow-hidden rounded-xl shadow-[var(--shadow-border)] bg-white dark:bg-neutral-900">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                return (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : (
                      <FlexRender header={header} />
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell
                colSpan={columns.length || 1}
                className="h-24 text-center text-neutral-500 dark:text-neutral-400"
              >
                Loading...
              </TableCell>
            </TableRow>
          ) : table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row, idx) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && "selected"}
                className={
                  idx % 2 === 1
                    ? "bg-neutral-50/75 dark:bg-neutral-800/30"
                    : "bg-white dark:bg-neutral-900"
                }
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>   
                    <FlexRender cell={cell} />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={columns.length || 1}
                className="h-24 text-center text-neutral-500 dark:text-neutral-400"
              >
                {emptyMessage}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {/* Pagination Footer */}
      {!isLoading && totalItems > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-3.5 px-6 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50">
          {/* Showing X to Y of Z */}
          <div className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
            Showing{" "}
            <span className="font-semibold text-neutral-800 dark:text-neutral-200">
              {startRange}
            </span>{" "}
            to{" "}
            <span className="font-semibold text-neutral-800 dark:text-neutral-200">
              {endRange}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-neutral-800 dark:text-neutral-200">
              {totalItems}
            </span>{" "}
            users
          </div>

          {/* Pagination Controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="relative w-8 h-8 rounded-lg border border-neutral-200/90 dark:border-neutral-700 bg-gradient-to-b from-white to-neutral-50 dark:from-neutral-800 dark:to-neutral-900 flex items-center justify-center text-neutral-600 dark:text-neutral-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(0,0,0,0.04)] disabled:text-neutral-300 dark:disabled:text-neutral-600 disabled:shadow-none disabled:cursor-not-allowed cursor-pointer hover:not-disabled:border-[#F65F42]/60 hover:not-disabled:text-[#F65F42] transition-[transform,border-color,color,background-color,box-shadow] duration-150 ease-[var(--ease-out)] active:not-disabled:scale-[0.96] after:absolute after:-inset-[3px] select-none"
              aria-label="Previous page"
            >
              <ChevronLeftIcon aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
            </button>

            {pageItems.map((item, idx) => {
              if (typeof item === "string") {
                return (
                  <span
                    key={`dots-${idx}`}
                    className="w-8 h-8 flex items-center justify-center text-xs text-neutral-400 select-none"
                  >
                    ...
                  </span>
                );
              }

              const isActive = currentPage === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => table.setPageIndex(item)}
                  className={`relative w-8 h-8 rounded-lg text-sm tabular-nums flex items-center justify-center cursor-pointer select-none transition-[transform,border-color,color,background-color,box-shadow] duration-150 ease-[var(--ease-out)] active:scale-[0.96] after:absolute after:-inset-[3px] ${isActive
                    ? "border border-[#DC4A2E] bg-gradient-to-b from-[#FF755A] to-[#F65F42] text-white font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.38),inset_0_-1px_1px_rgba(0,0,0,0.16),0_1px_4px_rgba(246,95,66,0.28)]"
                    : "border border-neutral-200/90 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 bg-gradient-to-b from-white to-neutral-50 dark:from-neutral-800 dark:to-neutral-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(0,0,0,0.04)] hover:border-[#F65F42]/60 hover:text-[#F65F42]"
                    }`}
                  aria-current={isActive ? "page" : undefined}
                >
                  {item + 1}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="relative w-8 h-8 rounded-lg border border-neutral-200/90 dark:border-neutral-700 bg-gradient-to-b from-white to-neutral-50 dark:from-neutral-800 dark:to-neutral-900 flex items-center justify-center text-neutral-600 dark:text-neutral-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(0,0,0,0.04)] disabled:text-neutral-300 dark:disabled:text-neutral-600 disabled:shadow-none disabled:cursor-not-allowed cursor-pointer hover:not-disabled:border-[#F65F42]/60 hover:not-disabled:text-[#F65F42] transition-[transform,border-color,color,background-color,box-shadow] duration-150 ease-[var(--ease-out)] active:not-disabled:scale-[0.96] after:absolute after:-inset-[3px] select-none"
              aria-label="Next page"
            >
              <ChevronRightIcon aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DataTable;

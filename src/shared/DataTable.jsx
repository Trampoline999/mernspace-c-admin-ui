import React, { useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Pagination } from "@/components/ui/pagination";
import { cn } from "cn";

/**
 * Reusable DataTable built on BoardUI primitives (`Table`, `Pagination`)
 * and TanStack Table v8 (`useReactTable`).
 */
export function DataTable({
  columns = [],
  data = [],
  isLoading = false,
  emptyMessage = "No results.",
  initialPageSize = 10,
  manualPagination = false,
  totalCount,
  pagination: controlledPagination,
  onPaginationChange,
  size = "md",
  toolbar,
  ariaLabel = "Data table",
  itemLabel = "users",
}) {
  const [internalPagination, setInternalPagination] = useState({
    pageIndex: 0,
    pageSize: initialPageSize,
  });

  const isControlled =
    controlledPagination !== undefined && onPaginationChange !== undefined;

  const pagination = isControlled ? controlledPagination : internalPagination;
  const handlePaginationChange = isControlled
    ? onPaginationChange
    : setInternalPagination;

  const totalItems = manualPagination ? (totalCount ?? data.length) : data.length;
  const pageCount = Math.max(
    Math.ceil(totalItems / (pagination.pageSize || initialPageSize)),
    1
  );

  // TanStack Table handles row models, headers, and pagination state.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    state: { pagination },
    onPaginationChange: handlePaginationChange,
    manualPagination,
    ...(manualPagination ? { pageCount } : {}),
    getCoreRowModel: getCoreRowModel(),
    ...(!manualPagination ? { getPaginationRowModel: getPaginationRowModel() } : {}),
  });

  const headers = table.getHeaderGroups()[0]?.headers ?? [];
  const rows = isLoading ? [] : table.getRowModel().rows;
  const totalPages = table.getPageCount();
  const showFooter = !isLoading && totalPages > 1;

  return (
    <section
      aria-busy={isLoading || undefined}
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-2xs",
        showFooter ? "pb-2" : "pb-0",
        toolbar ? "pt-2" : "pt-0"
      )}
    >
      {/* Top Toolbar (BoardUI card header) */}
      {toolbar && (
        <div className="flex w-full flex-col items-start gap-2 px-6 pb-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col justify-center gap-0.5">
            <span className="text-[13px] font-medium leading-4 text-neutral-400 dark:text-neutral-500">
              Total Results
            </span>
            {isLoading ? (
              <span className="flex h-4 items-center">
                <span className="h-3.5 w-20 rounded bg-neutral-200/80 dark:bg-neutral-800 animate-pulse" />
              </span>
            ) : (
              <span className="text-[13px] font-medium leading-4 text-neutral-900 dark:text-neutral-100 tabular-nums">
                {totalItems.toLocaleString()} {itemLabel}
              </span>
            )}
          </div>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
            {toolbar}
          </div>
        </div>
      )}

      {/* BoardUI Table */}
      <Table aria-label={ariaLabel} size={size} selectionMode="none">
        <TableHeader>
          {headers.map((header, index) => (
            <TableColumn
              key={header.id}
              id={header.id}
              isRowHeader={index === 0}
            >
              {header.isPlaceholder
                ? null
                : flexRender(header.column.columnDef.header, header.getContext())}
            </TableColumn>
          ))}
        </TableHeader>

        <TableBody
          renderEmptyState={() => (
            <div className="flex h-24 items-center justify-center text-sm text-neutral-500 dark:text-neutral-400">
              {isLoading ? "Loading..." : emptyMessage}
            </div>
          )}
        >
          {rows.map((row) => (
            <TableRow key={row.id} id={row.id}>
              {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* BoardUI Pagination Footer */}
      {showFooter && (
        <div className="border-t border-neutral-200/80 dark:border-neutral-800 px-6 pt-2">
          <Pagination
            page={pagination.pageIndex + 1}
            totalPages={totalPages}
            onChange={(nextPage) => table.setPageIndex(nextPage - 1)}
          />
        </div>
      )}
    </section>
  );
}

export default DataTable;

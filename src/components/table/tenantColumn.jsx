import { Pencil } from "lucide-react";
import { DeleteResturantPopOver } from "@/components/common/DeleteResturantPopOver";

const baseColumns = [
  {
    accessorKey: "id",
    header: "ID",
    cell: ({ getValue }) => {
      const id = getValue();
      return (
        <span className="tabular-nums font-medium text-neutral-500 dark:text-neutral-400">
          {id}
        </span>
      );
    },
  },
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ getValue }) => {
      const name = getValue();
      return (
        <span className="font-medium text-neutral-900 dark:text-neutral-100">
          {name}
        </span>
      );
    },
  },
  {
    accessorKey: "address",
    header: "Address",
    cell: ({ getValue }) => {
      const address = getValue();
      return (
        <span className="text-neutral-600 dark:text-neutral-400">
          {address}
        </span>
      );
    },
  },
];


export const getTenantColumns = (onEdit, onDelete) => {
  return [
    ...baseColumns, {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label={`Edit ${row.original.name || "tenant"}`}
            onClick={() => onEdit?.(row.original)}
            className="relative inline-flex size-8 items-center justify-center rounded-lg text-neutral-500 transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] hover:bg-neutral-100 hover:text-neutral-900 active:scale-[0.96] dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100 after:absolute after:-inset-0.5 cursor-pointer"
          >
            <Pencil aria-hidden="true" strokeWidth={2.1} className="size-4" />
          </button>

          <DeleteResturantPopOver tenant={row.original} onDelete={onDelete} />
        </div>
      ),
    }
  ]
}

export const columns = getTenantColumns();
import { Pencil } from "lucide-react";
import { DeleteUserPopover } from "../common/DeleteUserPopover";
const baseColumns = [
  {
    accessorKey: "id",
    header: "ID",
    cell: ({ getValue }) => {
      const id = getValue();
      return <span className="tabular-nums font-medium text-neutral-500 dark:text-neutral-400">{id}</span>;
    }
  },
  {
    accessorKey: "username",
    header: "Username",
    accessorFn: (row) => `${row.firstName} ${row.lastName}`.trim() || "-",
    cell: ({ getValue }) => {
      const name = getValue();
      const formatted = name ? name.charAt(0).toUpperCase() + name.slice(1) : "-";
      return <span className="font-medium text-neutral-900 dark:text-neutral-100">{formatted}</span>;
    }
  },
  {
    accessorKey: "role",
    header: "Role",
    cell: ({ getValue }) => {
      const role = getValue();
      if (!role) return "-";
      const label = role.charAt(0).toUpperCase() + role.slice(1);
      return (
        <span className="text-neutral-700 dark:text-neutral-300">{label}</span>
      );
    },
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ getValue }) => (
      <span className="text-neutral-600 dark:text-neutral-400">{getValue()}</span>
    ),
  },
  {
    id: "createdAt",
    accessorFn: (row) => row.createdAt || row["created at"] || "",
    header: "Created at",
    cell: ({ getValue }) => {
      const val = getValue();
      if (!val) return "-";
      try {
        const date = new Date(val);
        const formatted = isNaN(date.getTime()) ? val : date.toLocaleDateString();
        return <span className="tabular-nums text-neutral-600 dark:text-neutral-400">{formatted}</span>;
      } catch {
        return val;
      }
    },
  },
  {
    id: "restaurant",
    accessorFn: (row) => row.tenant?.name || row.restaurant?.name || "",
    header: "Restaurant",
    cell: ({ getValue }) => {
      const name = getValue();
      if (!name) {
        return <span className="text-neutral-400 dark:text-neutral-500">-</span>;
      }
      return <span className="text-neutral-600 dark:text-neutral-400">{name}</span>;
    },
  },
];

export const getUserColumns = (onEdit, onDelete) => [
  ...baseColumns,
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => (
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label={`Edit ${row.original.firstName || "user"} ${row.original.lastName || ""}`.trim()}
          onClick={() => onEdit?.(row.original)}
          className="relative inline-flex size-8 items-center justify-center rounded-lg text-neutral-500 transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] hover:bg-neutral-100 hover:text-neutral-900 active:scale-[0.96] dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100 after:absolute after:-inset-0.5 cursor-pointer"
        >
          <Pencil aria-hidden="true" strokeWidth={2.1} className="size-4" />
        </button>

        <DeleteUserPopover user={row.original} onDelete={onDelete} />
      </div>
    ),
  },
];

// Kept for consumers that import the static table definition.
export const columns = getUserColumns();

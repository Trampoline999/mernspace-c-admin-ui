export const columns = [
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
    id: "Resturant",
    accessorFn: (row) => row.createdAt || row["created at"] || "",
    header: "resturant",
    cell: ({ getValue }) => {
      const val = getValue();
      return <span className="text-neutral-600 dark:text-neutral-400">{val}</span>;
    },
  },
];

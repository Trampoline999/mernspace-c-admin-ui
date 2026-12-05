export const columns = [
  {
    accessorKey: "id",
    header: "ID",
    cell: ({ getValue }) => {
      const id = getValue();
      return <span className="tabular-nums">{id}</span>;
    }
  },
  {
    accessorKey: "username",
    header: "Username",
    accessorFn: (row) => `${row.firstName} ${row.lastName}`.trim() || "-",
    cell: ({ getValue }) => {
      const name = getValue();
      return name ? name.charAt(0).toUpperCase() + name.slice(1) : "-";
    }
  },
  {
    accessorKey: "role",
    header: "Role",
    cell: ({ getValue }) => {
      const role = getValue();
      return role ? role.charAt(0).toUpperCase() + role.slice(1) : "-";
    },
  },
  {
    accessorKey: "email",
    header: "Email",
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
        return <span className="tabular-nums">{formatted}</span>;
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
      return val;
    },
  },
];

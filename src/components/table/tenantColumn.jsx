export const columns = [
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

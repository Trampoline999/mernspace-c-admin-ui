import {
  Cell,
  Column,
  Row,
  Table as AriaTable,
  TableBody,
  TableHeader,
} from "react-aria-components";
import { cn } from "cn";

/**
 * BoardUI-style Table primitive powered by `react-aria-components`.
 *
 * React Aria's `TableHeader`, `Column`, `TableBody`, `Row`, and `Cell` are
 * collection components inspected internally by React Aria, so they are
 * re-exported directly and styled via `.bui-table` rules in `src/index.css`.
 */
function Table({
  size = "md",
  className,
  containerClassName,
  ...props
}) {
  return (
    <div
      data-slot="table-container"
      className={cn("relative w-full overflow-x-auto", containerClassName)}
    >
      <AriaTable
        data-slot="table"
        {...props}
        className={cn("bui-table", size === "sm" && "bui-table-sm", className)}
      />
    </div>
  );
}

export {
  Table,
  TableHeader,
  Column as TableColumn,
  TableBody,
  Row as TableRow,
  Cell as TableCell,
};

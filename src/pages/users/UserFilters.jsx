import { Search } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

const ROLE_LABELS = {
  all: "All roles",
  admin: "Admin",
  manager: "Manager",
  employee: "Employee",
  customer: "Customer",
};

export const UserFilters = ({ filters, onFilterChange }) => {

  const handleChange = (key, value) => {
    return onFilterChange({
      ...filters,
      [key]: value,
    });
  };
  return (
    <div className="flex items-center gap-2.5 flex-wrap flex-1">
      {/* Search Input */}
      <div className="relative w-full sm:w-64 md:w-72">
        <Search aria-hidden="true" strokeWidth={2.15} className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" />
        <Input
          type="text"
          placeholder="Search..."
          value={filters.search}
          onChange={(e) => handleChange("search", e.target.value)}
          className="pl-9.5 pr-4 h-9 bg-neutral-100/90 dark:bg-neutral-800/90 border-0 rounded-full text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus-visible:ring-1 focus-visible:ring-neutral-300 shadow-none"
        />
      </div>

      {/* Role Select Filter */}
      <Select value={filters.role} onValueChange={(value) => handleChange("role", value)}>
        <SelectTrigger
          aria-label="Filter by role"
          className="h-9 min-w-[120px] bg-white dark:bg-neutral-900 border border-neutral-200/90 dark:border-neutral-700/80 rounded-xl px-3.5 text-sm font-medium text-neutral-900 dark:text-neutral-100 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:bg-neutral-50 dark:hover:bg-neutral-800/80 hover:border-neutral-300 dark:hover:border-neutral-600"
        >
          <SelectValue placeholder="All roles">
            {ROLE_LABELS[filters.role] ?? "All Roles"}
          </SelectValue>
        </SelectTrigger>
        <SelectContent align="start">
          <SelectItem value="all">All roles</SelectItem>
          <SelectItem value="admin">Admin</SelectItem>
          <SelectItem value="manager">Manager</SelectItem>
          <SelectItem value="employee">Employee</SelectItem>
          <SelectItem value="customer">Customer</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};

export default UserFilters;

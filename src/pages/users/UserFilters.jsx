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
    <div className="flex items-center gap-2 flex-wrap flex-1">
      {/* Role Select Filter */}
      <Select value={filters.role} onValueChange={(value) => handleChange("role", value)}>
        <SelectTrigger
          size="sm"
          aria-label="Filter by role"
          className="min-w-[108px] px-2.5 text-[13px]"
        >
          <SelectValue placeholder="All roles">
            {ROLE_LABELS[filters.role] ?? "All roles"}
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

      {/* Search Input */}
      <div className="relative w-full sm:w-52 md:w-56">
        <Search aria-hidden="true" strokeWidth={2} className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-neutral-400 pointer-events-none" />
        <Input
          type="text"
          placeholder="Search..."
          value={filters.search}
          onChange={(e) => handleChange("search", e.target.value)}
          className="h-8 pl-8 pr-3.5 rounded-full text-[13px]"
        />
      </div>
    </div>
  );
};

export default UserFilters;

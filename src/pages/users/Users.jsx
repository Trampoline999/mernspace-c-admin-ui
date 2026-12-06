import React, { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Search } from "lucide-react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { columns } from "@/components/table/userColumns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DataTable } from "@/shared/DataTable";
import { useAuthStore } from "@/store";
import { createUser, getUsers } from "@/http/api";
import { UserDrawer } from "./forms/userForm";
import { UserFilters } from "./UserFilters";
import useDebounce from "@/hooks/useDebounce.js";


const EMPTY_USERS = [];
const PER_PAGE = 10;

const Users = () => {
  const { user } = useAuthStore();
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: PER_PAGE,
  });


  // Drawer state for Create User
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const currentPage = pagination.pageIndex + 1;
  const perPage = pagination.pageSize;

  const [filters, setFilters] = useState({
    search: '',
    role: 'All roles',
  })

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPagination((prev) => ({
      ...prev,
      pageIndex: 0,
    }));
  };

  const debounceSearch = useDebounce(filters.search, 300)

  const {
    data: usersResponse,
    isLoading,
    isPlaceholderData,
    isError,
    error,
  } = useQuery({
    queryKey: ["users", { currentPage, perPage, search: debounceSearch, role: filters.role }],
    queryFn: async () => {
      const params = new URLSearchParams({
        currentPage: String(currentPage),
        perPage: String(perPage),
      });
      if (debounceSearch.trim()) {
        params.set("search", debounceSearch.trim());
      }
      if (filters.role && filters.role !== "all" && filters.role !== "All Roles") {
        params.set("role", filters.role);
      }
      const response = await getUsers(params.toString());
      return response.data;
    },
    placeholderData: keepPreviousData,
    enabled: user?.role === "admin",
  });

  const queryClient = useQueryClient();
  const [createError, setCreateError] = useState(null);

  const createMutate = useMutation({
    // Wrap so the mutation context (2nd arg) is not forwarded to axios as config
    mutationFn: (userData) => createUser(userData),
    onSuccess: () => {
      setCreateError(null);
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setIsDrawerOpen(false);
    },
    onError: (mutationError) => {
      setCreateError(
        mutationError?.response?.data?.message ||
        mutationError?.message ||
        "Failed to create user."
      );
    },
  });

  // Role Protection: Only admins can view this page
  if (user && user.role !== "admin") {
    return <Navigate to="/home" replace={true} />;
  }

  const users = usersResponse?.data || EMPTY_USERS;
  const totalUsers = usersResponse?.total ?? 0;

  return (
    <div className="space-y-6">
      {/* Breadcrumb Navigation */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link to="/home" />}>
              Dashboard
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Users</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-balance text-neutral-900 dark:text-neutral-100">
          Users
        </h1>
        <p className="text-sm text-pretty text-neutral-500 dark:text-neutral-400 mt-1">
          Manage and view all registered users across the platform.
        </p>
      </div>

      {/* Error state */}
      {isError && (
        <div className="animate-field-error p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 text-sm font-medium text-pretty">
          {error?.response?.data?.message ||
            error?.message ||
            "Failed to load users."}
        </div>
      )}

      {/* Main Content Area */}
      <div className="space-y-4">
        {/* Top Filter & Action Toolbar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-2 bg-white dark:bg-neutral-900 rounded-xl shadow-[var(--shadow-border)]">
          <UserFilters filters={filters} onFilterChange={handleFilterChange} />

          {/* Right Action: Create User Drawer Trigger */}
          <Button
            type="button"
            variant="brand"
            onClick={() => setIsDrawerOpen(true)}
            className="pl-3.5 pr-4 shrink-0"
          >
            <Plus aria-hidden="true" strokeWidth={2.25} className="w-4 h-4 text-white !text-white" />
            <span className="text-white !text-white">Create users</span>
          </Button>
        </div>

        {/* Table Data */}
        <div
          className={`transition-opacity duration-200 ease-[var(--ease-out)] ${isPlaceholderData ? "opacity-60" : "opacity-100"
            }`}
        >
          <DataTable
            columns={columns}
            data={users}
            isLoading={isLoading}
            manualPagination={true}
            manualFiltering={true}
            totalCount={totalUsers}
            pagination={pagination}
            onPaginationChange={setPagination}
          />
        </div>

        {/* Create User Drawer */}
        <UserDrawer
          open={isDrawerOpen}
          onOpenChange={setIsDrawerOpen}
          onSubmit={createMutate.mutateAsync}
          isSubmitting={createMutate.isPending}
          error={createError}
        />
      </div>
    </div>
  );
};

export default Users;

import React, { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Plus } from "lucide-react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { getUserColumns } from "@/components/table/userColumns";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/shared/DataTable";
import { useAuthStore } from "@/store";
import { createUser, deleteUser, getUsers, updateUser } from "@/http/api";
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

  // Drawer state for creating and editing users
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const currentPage = pagination.pageIndex + 1;
  const perPage = pagination.pageSize;

  const [filters, setFilters] = useState({
    search: "",
    role: "all",
  });

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPagination((prev) => ({
      ...prev,
      pageIndex: 0,
    }));
  };

  const debounceSearch = useDebounce(filters.search, 300);

  const {
    data: usersResponse,
    isLoading,
    isPlaceholderData,
    isError,
    error,
  } = useQuery({
    queryKey: [
      "users",
      { currentPage, perPage, search: debounceSearch, role: filters.role },
    ],
    queryFn: async () => {
      const params = new URLSearchParams({
        currentPage: String(currentPage),
        perPage: String(perPage),
      });
      if (debounceSearch.trim()) {
        params.set("search", debounceSearch.trim());
      }
      const normalizedRole = filters.role?.trim().toLowerCase();
      if (
        normalizedRole &&
        normalizedRole !== "all" &&
        normalizedRole !== "all roles"
      ) {
        params.set("role", filters.role);
      }
      const response = await getUsers(params.toString());
      return response.data;
    },
    placeholderData: keepPreviousData,
    enabled: user?.role === "admin",
  });

  const queryClient = useQueryClient();
  const [saveError, setSaveError] = useState(null);

  const saveMutation = useMutation({
    mutationFn: ({ userId, userData }) =>
      userId ? updateUser(userId, userData) : createUser(userData),
    onSuccess: () => {
      setSaveError(null);
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (mutationError) => {
      setSaveError(
        mutationError?.response?.data?.message ||
          mutationError?.message ||
          "Failed to save user.",
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteUser(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error) => {
      console.error(
        "Failed to delete user:",
        error?.response?.data?.errors?.[0]?.msg ||
          error?.response?.data?.message ||
          error.message,
      );
    },
  });

  const handledelete = async (user) => {
    try {
      await deleteMutation.mutateAsync(user.id);
      setIsDrawerOpen(false);
    } catch (error) {
      console.error("Failed to delete user:", error);
    }
  };

  const openCreateDrawer = () => {
    setSelectedUser(null);
    setSaveError(null);
    setIsDrawerOpen(true);
  };

  const openEditDrawer = (userToEdit) => {
    setSelectedUser(userToEdit);
    setSaveError(null);
    setIsDrawerOpen(true);
  };

  const handleDrawerOpenChange = (open) => {
    setIsDrawerOpen(open);
    if (!open) {
      setSelectedUser(null);
      setSaveError(null);
    }
  };

  // Role Protection: Only admins can view this page
  if (user && user.role !== "admin") {
    return <Navigate to="/home" replace={true} />;
  }

  const users = usersResponse?.data || EMPTY_USERS;
  const totalUsers = usersResponse?.total ?? 0;
  const userColumns = getUserColumns(openEditDrawer, handledelete);
  const isEditing = Boolean(selectedUser);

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
        {/* Table Data inside unified BoardUI card */}
        <div
          className={`transition-opacity duration-200 ease-[var(--ease-out)] ${
            isPlaceholderData ? "opacity-60" : "opacity-100"
          }`}
        >
          <DataTable
            ariaLabel="Users"
            itemLabel="users"
            columns={userColumns}
            data={users}
            isLoading={isLoading}
            manualPagination={true}
            totalCount={totalUsers}
            pagination={pagination}
            onPaginationChange={setPagination}
            toolbar={
              <>
                <UserFilters
                  filters={filters}
                  onFilterChange={handleFilterChange}
                />
                <Button
                  type="button"
                  variant="primary"
                  size="small"
                  leadingIcon={Plus}
                  onClick={openCreateDrawer}
                  className="px-2.5 shrink-0"
                >
                  Create users
                </Button>
              </>
            }
          />
        </div>

        {/* Create/Edit User Drawer */}
        <UserDrawer
          open={isDrawerOpen}
          onOpenChange={handleDrawerOpenChange}
          initialValues={selectedUser}
          mode={isEditing ? "edit" : "create"}
          onSubmit={(userData) =>
            saveMutation.mutateAsync({
              userId: selectedUser?.id,
              userData,
            })
          }
          isSubmitting={saveMutation.isPending}
          error={saveError}
        />
      </div>
    </div>
  );
};

export default Users;

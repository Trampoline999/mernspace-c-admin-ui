import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Plus, Search } from "lucide-react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { getTenantColumns } from "@/components/table/tenantColumn.jsx";
import { DataTable } from "@/shared/DataTable";
import { createTenant, deleteTenant, getTenants, updateTenant } from "@/http/api";
import { TenantDrawer } from "./forms/TenantForm";

const EMPTY_TENANTS = [];
const PER_PAGE = 10;

const getApiErrorMessage = (err, fallback) =>
  err?.response?.data?.errors?.[0]?.msg ||
  err?.response?.data?.message ||
  err?.message ||
  fallback;

export const Tenants = () => {
  const queryClient = useQueryClient();

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: PER_PAGE,
  });

  // Static filter state (UI only, filtering logic deferred)
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [selectedTenant, setSelectedTenant] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [saveError, setSaveError] = useState(null);

  const currentPage = pagination.pageIndex + 1;
  const perPage = pagination.pageSize;

  const {
    data: tenantsResponse,
    isLoading,
    isPlaceholderData,
    isError,
    error,
  } = useQuery({
    queryKey: ["tenants", { currentPage, perPage }],
    queryFn: async () => {
      const queryString = new URLSearchParams({
        currentPage: String(currentPage),
        perPage: String(perPage),
      }).toString();
      const response = await getTenants(queryString);
      return response.data;
    },
    placeholderData: keepPreviousData,
  });

  const saveMutation = useMutation({
    mutationFn: ({ tenantId, tenantData }) =>
      tenantId ? updateTenant(tenantId, tenantData) : createTenant(tenantData),
    onSuccess: () => {
      setSaveError(null);
      queryClient.invalidateQueries({ queryKey: ["tenants"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (mutationError) => {
      setSaveError(getApiErrorMessage(mutationError, "Failed to save restaurant."));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteTenant(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["tenants"] });
      await queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (mutationError) => {
      console.error(
        "Failed to delete restaurant:",
        getApiErrorMessage(mutationError, "Failed to delete restaurant.")
      );
    },
  });

  const openCreateDrawer = () => {
    setSelectedTenant(null);
    setSaveError(null);
    setIsDrawerOpen(true);
  };

  const openEditDrawer = (tenantToEdit) => {
    setSelectedTenant(tenantToEdit);
    setSaveError(null);
    setIsDrawerOpen(true);
  };

  const handleDrawerOpenChange = (open) => {
    setIsDrawerOpen(open);
    if (!open) {
      setSelectedTenant(null);
      setSaveError(null);
    }
  };

  const handleDelete = async (tenant) => {
    try {
      await deleteMutation.mutateAsync(tenant.id);
      setIsDrawerOpen(false);
    } catch (deleteError) {
      console.error("Failed to delete restaurant:", deleteError);
    }
  };

  const tenants = tenantsResponse?.data || EMPTY_TENANTS;
  const totalTenants = tenantsResponse?.total ?? 0;
  const tenantColumns = getTenantColumns(openEditDrawer, handleDelete);
  const isEditing = Boolean(selectedTenant);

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
            <BreadcrumbPage>Restaurants</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-balance text-neutral-900 dark:text-neutral-100">
          Restaurants
        </h1>
        <p className="text-sm text-pretty text-neutral-500 dark:text-neutral-400 mt-1">
          Manage and view all registered restaurants across the platform.
        </p>
      </div>

      {/* Error state */}
      {isError && (
        <div className="animate-field-error p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 text-sm font-medium text-pretty">
          {getApiErrorMessage(error, "Failed to load restaurants.")}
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
            ariaLabel="Restaurants"
            itemLabel="restaurants"
            columns={tenantColumns}
            data={tenants}
            isLoading={isLoading}
            manualPagination={true}
            totalCount={totalTenants}
            pagination={pagination}
            onPaginationChange={setPagination}
            toolbar={
              <>
                <div className="flex items-center gap-2 flex-wrap">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger
                      size="sm"
                      aria-label="Filter by status"
                      className="min-w-[108px] px-2.5 text-[13px]"
                    >
                      <SelectValue placeholder="All status" />
                    </SelectTrigger>
                    <SelectContent align="start">
                      <SelectItem value="all">All status</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="suspended">Suspended</SelectItem>
                    </SelectContent>
                  </Select>

                  <div className="relative w-full sm:w-52 md:w-56">
                    <Search
                      aria-hidden="true"
                      strokeWidth={2}
                      className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-neutral-400 pointer-events-none"
                    />
                    <Input
                      type="text"
                      placeholder="Search..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="h-8 pl-8 pr-3.5 rounded-full text-[13px]"
                    />
                  </div>
                </div>

                <Button
                  type="button"
                  variant="primary"
                  size="small"
                  leadingIcon={Plus}
                  onClick={openCreateDrawer}
                  className="px-2.5 shrink-0"
                >
                  Create restaurant
                </Button>
              </>
            }
          />
        </div>

        {/* Create/Edit Restaurant Drawer */}
        <TenantDrawer
          open={isDrawerOpen}
          onOpenChange={handleDrawerOpenChange}
          initialValues={selectedTenant}
          mode={isEditing ? "edit" : "create"}
          onSubmit={(tenantData) =>
            saveMutation.mutateAsync({
              tenantId: selectedTenant?.id,
              tenantData,
            })
          }
          isSubmitting={saveMutation.isPending}
          error={saveError}
        />
      </div>
    </div>
  );
};

export default Tenants;

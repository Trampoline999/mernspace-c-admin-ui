import React, { useState } from "react";
import { Link } from "react-router-dom";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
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

import { columns } from "@/components/table/tenantColumn.jsx";
import { DataTable } from "@/shared/DataTable";
import { getTenants } from "@/http/api";
import { TenantDrawer } from "./forms/TenantForm";

const EMPTY_TENANTS = [];
const PER_PAGE = 10;

export const Tenants = () => {
  const queryClient = useQueryClient();

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: PER_PAGE,
  });

  // Static filter state (UI only, filtering logic deferred)
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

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

  const tenants = tenantsResponse?.data || EMPTY_TENANTS;
  const totalTenants = tenantsResponse?.total ?? 0;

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
          {error?.response?.data?.message ||
            error?.message ||
            "Failed to load restaurants."}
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
            columns={columns}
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
                    <Search aria-hidden="true" strokeWidth={2} className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-neutral-400 pointer-events-none" />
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
                  onClick={() => setIsDrawerOpen(true)}
                  className="px-2.5 shrink-0"
                >
                  Create restaurant
                </Button>
              </>
            }
          />
        </div>

        {/* Create Restaurant Drawer */}
        <TenantDrawer
          open={isDrawerOpen}
          onOpenChange={setIsDrawerOpen}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ["tenants"] });
            setIsDrawerOpen(false);
          }}
        />
      </div>
    </div>
  );
};

export default Tenants;

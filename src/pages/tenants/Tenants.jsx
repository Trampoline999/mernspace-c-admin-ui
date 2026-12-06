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
        {/* Top Filter & Action Toolbar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-2 bg-white dark:bg-neutral-900 rounded-xl shadow-[var(--shadow-border)]">
          {/* Left Filter Controls */}
          <div className="flex items-center gap-2.5 flex-wrap flex-1">
            {/* Search Input */}
            <div className="relative w-full sm:w-64 md:w-72">
              <Search aria-hidden="true" strokeWidth={2.15} className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" />
              <Input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9.5 pr-4 h-9 bg-neutral-100/90 dark:bg-neutral-800/90 border-0 rounded-full text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus-visible:ring-1 focus-visible:ring-neutral-300 shadow-none"
              />
            </div>

            {/* Status Select Filter (Static UI) */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger
                aria-label="Filter by status"
                className="h-9 min-w-[120px] bg-white dark:bg-neutral-900 border border-neutral-200/90 dark:border-neutral-700/80 rounded-xl px-3.5 text-sm font-medium text-neutral-900 dark:text-neutral-100 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:bg-neutral-50 dark:hover:bg-neutral-800/80 hover:border-neutral-300 dark:hover:border-neutral-600"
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
          </div>

          {/* Right Action: Create Restaurant Drawer Trigger */}
          <Button
            type="button"
            variant="brand"
            onClick={() => setIsDrawerOpen(true)}
            className="pl-3.5 pr-4 shrink-0"
          >
            <Plus aria-hidden="true" strokeWidth={2.25} className="w-4 h-4 text-white !text-white" />
            <span className="text-white !text-white">Create restaurant</span>
          </Button>
        </div>

        {/* Table Data */}
        <div
          className={`transition-opacity duration-200 ease-[var(--ease-out)] ${
            isPlaceholderData ? "opacity-60" : "opacity-100"
          }`}
        >
          <DataTable
            columns={columns}
            data={tenants}
            isLoading={isLoading}
            manualPagination={true}
            totalCount={totalTenants}
            pagination={pagination}
            onPaginationChange={setPagination}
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

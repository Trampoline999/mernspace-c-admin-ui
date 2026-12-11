import React from "react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";

import { Tenants } from "./Tenants";
import { createTenant, deleteTenant, getTenants, updateTenant } from "@/http/api";

vi.mock("@/http/api", () => ({
  getTenants: vi.fn(),
  createTenant: vi.fn(),
  updateTenant: vi.fn(),
  deleteTenant: vi.fn(),
}));

const mockTenants = [
  {
    id: 1,
    name: "Grand Palace Hotel",
    address: "12 MG Road, Bengaluru",
    createdAt: "2024-01-01T00:00:00.000Z",
  },
  {
    id: 2,
    name: "Seaside Residency",
    address: "88 Marine Drive, Kochi",
    createdAt: "2024-01-02T00:00:00.000Z",
  },
];

describe("Tenants Page", () => {
  let queryClient;

  beforeEach(() => {
    vi.clearAllMocks();
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });

    getTenants.mockResolvedValue({
      data: {
        data: mockTenants,
        total: 2,
      },
    });
    createTenant.mockResolvedValue({ data: { id: 3 } });
    updateTenant.mockResolvedValue({ data: { id: 1 } });
    deleteTenant.mockResolvedValue({ data: {} });
  });

  const renderComponent = () =>
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <Tenants />
        </MemoryRouter>
      </QueryClientProvider>
    );

  it("renders page title, breadcrumb, search input, and Create restaurant button", async () => {
    renderComponent();

    expect(
      screen.getByRole("heading", { level: 1, name: "Restaurants" })
    ).toBeInTheDocument();
    expect(screen.getByText("Dashboard")).toBeInTheDocument();

    expect(screen.getByPlaceholderText("Search...")).toBeInTheDocument();
    expect(
      screen.getByRole("combobox", { name: /filter by status/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /create restaurant/i })
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("Grand Palace Hotel")).toBeInTheDocument();
      expect(screen.getByText("12 MG Road, Bengaluru")).toBeInTheDocument();
      expect(screen.getByText("Seaside Residency")).toBeInTheDocument();
    });
  });

  it("opens create restaurant drawer when button is clicked and creates a restaurant", async () => {
    renderComponent();

    fireEvent.click(screen.getByRole("button", { name: /create restaurant/i }));

    await waitFor(() => {
      expect(screen.getByText("Create Restaurant")).toBeInTheDocument();
      expect(screen.getByTestId("tenant-form")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/restaurant name/i), {
      target: { value: "Green Leaf Bistro" },
    });
    fireEvent.change(screen.getByLabelText(/address/i), {
      target: { value: "44 Park Street, Kolkata" },
    });
    fireEvent.click(screen.getByRole("button", { name: /save/i }));

    await waitFor(() => {
      expect(createTenant).toHaveBeenCalledWith({
        name: "Green Leaf Bistro",
        address: "44 Park Street, Kolkata",
      });
    });

    await waitFor(() => {
      expect(screen.queryByText("Create Restaurant")).not.toBeInTheDocument();
    });
  });

  it("opens edit restaurant drawer and updates the restaurant", async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /edit grand palace hotel/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /edit grand palace hotel/i }));

    await waitFor(() => {
      expect(screen.getByText("Edit Restaurant")).toBeInTheDocument();
      expect(screen.getByLabelText(/restaurant name/i)).toHaveValue("Grand Palace Hotel");
      expect(screen.getByLabelText(/address/i)).toHaveValue("12 MG Road, Bengaluru");
    });

    fireEvent.change(screen.getByLabelText(/restaurant name/i), {
      target: { value: "Grand Palace Suites" },
    });
    fireEvent.click(screen.getByRole("button", { name: /save/i }));

    await waitFor(() => {
      expect(updateTenant).toHaveBeenCalledWith(1, {
        name: "Grand Palace Suites",
        address: "12 MG Road, Bengaluru",
      });
    });

    await waitFor(() => {
      expect(screen.queryByText("Edit Restaurant")).not.toBeInTheDocument();
    });
  });

  it("opens delete popover and deletes the restaurant when Yes is clicked", async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /delete grand palace hotel/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /delete grand palace hotel/i }));

    await waitFor(() => {
      expect(screen.getByText("Delete restaurant?")).toBeInTheDocument();
      expect(
        screen.getByText("Are you sure you want to delete Grand Palace Hotel?")
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /^yes$/i }));

    await waitFor(() => {
      expect(deleteTenant).toHaveBeenCalledWith(1);
    });
  });
});

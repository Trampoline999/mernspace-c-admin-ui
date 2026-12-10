import React from "react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";

import Users from "./Users";
import { useAuthStore } from "@/store";
import { createUser, getTenants, getUsers, updateUser } from "@/http/api";

vi.mock("@/store", () => ({
  useAuthStore: vi.fn(),
}));

vi.mock("@/http/api", () => ({
  getUsers: vi.fn(),
  getTenants: vi.fn(),
  createUser: vi.fn(),
  updateUser: vi.fn(),
}));

const mockUsers = [
  {
    id: 1,
    firstName: "John",
    lastName: "Doe",
    role: "admin",
    email: "john@example.com",
    createdAt: "2024-01-01T00:00:00.000Z",
  },
  {
    id: 2,
    firstName: "Jane",
    lastName: "Smith",
    role: "manager",
    email: "jane@example.com",
    createdAt: "2024-01-02T00:00:00.000Z",
    tenant: { id: 2, name: "Seaside Residency" },
  },
];

describe("Users Page with Filters, Table, and Drawer", () => {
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

    useAuthStore.mockReturnValue({
      user: { role: "admin" },
    });

    getUsers.mockResolvedValue({
      data: {
        data: mockUsers,
        total: 2,
      },
    });

    getTenants.mockResolvedValue({
      data: {
        data: [
          { id: 1, name: "Grand Palace Hotel", address: "MG Road" },
          { id: 2, name: "Seaside Residency", address: "Marine Drive" },
        ],
        total: 2,
      },
    });

    createUser.mockResolvedValue({ data: {} });
    updateUser.mockResolvedValue({ data: {} });
  });

  const renderComponent = () =>
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <Users />
        </MemoryRouter>
      </QueryClientProvider>
    );

  it("renders page title, breadcrumb, and static filter toolbar", async () => {
    renderComponent();

    // Verify page heading and breadcrumb
    expect(screen.getByRole("heading", { level: 1, name: "Users" })).toBeInTheDocument();
    expect(screen.getByText("Dashboard")).toBeInTheDocument();

    // Verify search input
    expect(screen.getByPlaceholderText("Search...")).toBeInTheDocument();

    // Verify Role filter dropdown and no status/ban filters
    expect(
      screen.getByRole("combobox", { name: /filter by role/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("combobox", { name: /filter by status/i })
    ).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/filter by ban/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/ban/i)).not.toBeInTheDocument();

    // Verify '+ Create users' button
    expect(
      screen.getByRole("button", { name: /create users/i })
    ).toBeInTheDocument();

    // Verify user table rows render
    await waitFor(() => {
      expect(screen.getByText("John Doe")).toBeInTheDocument();
      expect(screen.getByText("Jane Smith")).toBeInTheDocument();
      expect(screen.getByText("Seaside Residency")).toBeInTheDocument();
      expect(screen.getByText("-")).toBeInTheDocument();
    });

    // Initial query should not send role="all" or "All Roles"
    expect(getUsers).toHaveBeenCalledWith(expect.stringMatching(/^currentPage=1&perPage=\d+$/));
  });

  const fillUserForm = () => {
    fireEvent.change(screen.getByLabelText(/first name/i), {
      target: { value: "Alice" },
    });
    fireEvent.change(screen.getByLabelText(/last name/i), {
      target: { value: "Wonder" },
    });
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "alice@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: "password123" },
    });
    fireEvent.change(screen.getByLabelText(/confirm password/i), {
      target: { value: "password123" },
    });
  };

  // Opens the drawer, fills it with valid values, picks the Admin role, and
  // submits — the shared arrange-and-act step for the mutation flow tests.
  const openFillAndSubmit = async () => {
    fireEvent.click(screen.getByRole("button", { name: /create users/i }));

    await waitFor(() => {
      expect(screen.getByTestId("user-form")).toBeInTheDocument();
    });

    fillUserForm();

    const roleTrigger = screen.getByRole("combobox", { name: /select role/i });
    fireEvent.keyDown(roleTrigger, { key: "ArrowDown" });
    const roleOption = await screen.findByRole("option", { name: /admin/i });
    fireEvent.click(roleOption);

    fireEvent.click(screen.getByRole("button", { name: /save/i }));
  };

  it("opens the create user drawer when '+ Create users' is clicked", async () => {
    renderComponent();

    const createButton = screen.getByRole("button", { name: /create users/i });
    fireEvent.click(createButton);

    await waitFor(() => {
      expect(screen.getByText("Create User")).toBeInTheDocument();
      expect(
        screen.getByText(
          "Fill in the user details below to create a new user account."
        )
      ).toBeInTheDocument();
      expect(screen.getByTestId("user-form")).toBeInTheDocument();
    });
  });

  it("submits the form, calls createUser, closes the drawer, and refetches users on success", async () => {
    renderComponent();
    await openFillAndSubmit();

    await waitFor(() => {
      expect(createUser).toHaveBeenCalledWith(
        expect.objectContaining({
          firstName: "Alice",
          lastName: "Wonder",
          email: "alice@example.com",
          role: "admin",
          password: "password123",
        })
      );
    });

    // Drawer closes
    await waitFor(() => {
      expect(screen.queryByText("Create User")).not.toBeInTheDocument();
    });

    // Users list query invalidated → refetched
    await waitFor(() => {
      expect(getUsers.mock.calls.length).toBeGreaterThan(1);
    });
  });

  it("keeps the drawer open with values intact and shows the error message when createUser fails", async () => {
    createUser.mockRejectedValue({
      response: { data: { message: "Email already exists" } },
    });

    renderComponent();
    await openFillAndSubmit();

    // Readable error message renders inside the drawer
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Email already exists");
    });

    // Drawer stays open and field values are preserved
    expect(screen.getByTestId("user-form")).toBeInTheDocument();
    expect(screen.getByLabelText(/first name/i)).toHaveValue("Alice");
    expect(screen.getByLabelText(/last name/i)).toHaveValue("Wonder");
    expect(screen.getByLabelText(/email/i)).toHaveValue("alice@example.com");
  });

  it("opens an existing user in edit mode and updates it without changing the password", async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /edit john doe/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /edit john doe/i }));

    await waitFor(() => {
      expect(screen.getByText("Edit User")).toBeInTheDocument();
      expect(screen.getByLabelText(/first name/i)).toHaveValue("John");
      expect(screen.getByLabelText(/last name/i)).toHaveValue("Doe");
      expect(screen.getByLabelText(/email/i)).toHaveValue("john@example.com");
      expect(screen.getByLabelText(/new password/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /save/i }));

    await waitFor(() => {
      expect(updateUser).toHaveBeenCalledWith(
        1,
        expect.objectContaining({
          firstName: "John",
          lastName: "Doe",
          email: "john@example.com",
          role: "admin",
          tenantId: null,
        })
      );
    });

    const [, payload] = updateUser.mock.calls[0];
    expect(payload).not.toHaveProperty("password");
    expect(payload).not.toHaveProperty("confirmPassword");

    await waitFor(() => {
      expect(screen.queryByText("Edit User")).not.toBeInTheDocument();
    });
  });

  it("opens and closes the delete confirmation popover when clicking the delete action", async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /delete john doe/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /delete john doe/i }));

    await waitFor(() => {
      expect(screen.getByText("Delete user?")).toBeInTheDocument();
      expect(screen.getByText("Are you sure you want to delete John Doe?")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /^no$/i }));

    await waitFor(() => {
      expect(screen.queryByText("Delete user?")).not.toBeInTheDocument();
    });
  });
});

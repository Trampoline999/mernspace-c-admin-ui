import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { UserDrawer, UserForm } from "./userForm";
import { getTenants } from "@/http/api";

vi.mock("@/http/api", () => ({
  getTenants: vi.fn(),
  createUser: vi.fn(),
}));

const renderWithClient = (ui) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
  );
};

describe("UserForm Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getTenants.mockResolvedValue({
      data: {
        data: [
          { id: 1, name: "Grand Palace Hotel", address: "MG Road" },
          { id: 2, name: "Seaside Residency", address: "Marine Drive" },
        ],
        total: 2,
      },
    });
  });

  it("renders all fields and action buttons in a single flat form", () => {
    renderWithClient(<UserForm onCancel={vi.fn()} onSubmit={vi.fn()} />);

    // No grouped section cards
    expect(screen.queryByText("Basic info")).not.toBeInTheDocument();
    expect(screen.queryByText("Roles")).not.toBeInTheDocument();
    expect(screen.queryByText("Security info")).not.toBeInTheDocument();
    expect(screen.queryByText("Profile image")).not.toBeInTheDocument();

    // Fields
    expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/last name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/select role/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/restaurant/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();

    // Ensure 'ban', 'status', 'phone number', and 'designation' are NOT in the form
    expect(screen.queryByLabelText(/designation/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/phone number/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/ban/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/status/i)).not.toBeInTheDocument();

    // Buttons
    expect(screen.getByRole("button", { name: /save/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /cancel/i })).toBeInTheDocument();
  });

  it("shows validation errors when submitting empty required fields", async () => {
    const handleSubmit = vi.fn();
    renderWithClient(<UserForm onSubmit={handleSubmit} />);

    const saveButton = screen.getByRole("button", { name: /save/i });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(screen.getByText("First name is required")).toBeInTheDocument();
      expect(screen.getByText("Last name is required")).toBeInTheDocument();
      expect(screen.getByText("Email is required")).toBeInTheDocument();
      expect(screen.getByText("Please select a role")).toBeInTheDocument();
      expect(screen.getByText("Password is required")).toBeInTheDocument();
      expect(screen.getByText("Confirm password is required")).toBeInTheDocument();
    });

    expect(handleSubmit).not.toHaveBeenCalled();
  });

  it("validates password mismatch and invalid email format", async () => {
    renderWithClient(<UserForm onSubmit={vi.fn()} />);

    const emailInput = screen.getByLabelText(/email/i);
    fireEvent.change(emailInput, { target: { value: "invalid-email" } });

    const passwordInput = screen.getByLabelText(/^password$/i);
    fireEvent.change(passwordInput, { target: { value: "12345678" } });

    const confirmPasswordInput = screen.getByLabelText(/confirm password/i);
    fireEvent.change(confirmPasswordInput, { target: { value: "mismatch876" } });

    const saveButton = screen.getByRole("button", { name: /save/i });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(screen.getByText("Invalid email address")).toBeInTheDocument();
      expect(screen.getByText("Passwords do not match")).toBeInTheDocument();
    });
  });

  it("shows the restaurant field only when manager role is selected", async () => {
    renderWithClient(<UserForm onCancel={vi.fn()} onSubmit={vi.fn()} />);

    expect(screen.queryByLabelText(/restaurant/i)).not.toBeInTheDocument();

    const roleTrigger = screen.getByRole("combobox", { name: /select role/i });
    fireEvent.click(roleTrigger);
    const managerOption = await screen.findByRole("option", { name: /^manager$/i });
    fireEvent.pointerDown(managerOption);
    fireEvent.click(managerOption);

    await waitFor(() => {
      expect(screen.getByLabelText(/restaurant/i)).toBeInTheDocument();
    });

    fireEvent.click(roleTrigger);
    const adminOption = await screen.findByRole("option", { name: /^admin$/i });
    fireEvent.pointerDown(adminOption);
    fireEvent.click(adminOption);

    await waitFor(() => {
      expect(screen.queryByLabelText(/restaurant/i)).not.toBeInTheDocument();
    });
  });

  it("submits valid form values successfully", async () => {
    const handleSubmit = vi.fn();
    renderWithClient(
      <UserForm
        initialValues={{
          firstName: "John",
          lastName: "Doe",
          email: "john@example.com",
          role: "manager",
          tenantId: "1",
        }}
        onSubmit={handleSubmit}
      />
    );

    const passwordInput = screen.getByLabelText(/^password$/i);
    fireEvent.change(passwordInput, { target: { value: "password123" } });

    const confirmPasswordInput = screen.getByLabelText(/confirm password/i);
    fireEvent.change(confirmPasswordInput, { target: { value: "password123" } });

    const saveButton = screen.getByRole("button", { name: /save/i });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          firstName: "John",
          lastName: "Doe",
          email: "john@example.com",
          role: "manager",
          tenantId: "1",
          password: "password123",
          confirmPassword: "password123",
        })
      );
    });
  });

  it("calls onCancel when Cancel button is clicked", () => {
    const handleCancel = vi.fn();
    renderWithClient(<UserForm onCancel={handleCancel} onSubmit={vi.fn()} />);

    const cancelButton = screen.getByRole("button", { name: /cancel/i });
    fireEvent.click(cancelButton);

    expect(handleCancel).toHaveBeenCalledTimes(1);
  });

  it("disables Save and Cancel while isSubmitting is true", () => {
    renderWithClient(<UserForm onCancel={vi.fn()} onSubmit={vi.fn()} isSubmitting={true} />);

    expect(screen.getByRole("button", { name: /save/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /cancel/i })).toBeDisabled();
  });

  it("searches restaurants with debounce and selects tenantId", async () => {
    renderWithClient(
      <UserForm
        initialValues={{ role: "manager" }}
        onCancel={vi.fn()}
        onSubmit={vi.fn()}
      />
    );

    const restaurantInput = screen.getByLabelText(/restaurant/i);
    fireEvent.focus(restaurantInput);

    await waitFor(() => {
      expect(getTenants).toHaveBeenCalledWith("currentPage=1&perPage=20");
      expect(screen.getByText("Grand Palace Hotel")).toBeInTheDocument();
      expect(screen.getByText("Seaside Residency")).toBeInTheDocument();
    });

    fireEvent.change(restaurantInput, { target: { value: "Seaside" } });

    await waitFor(() => {
      expect(getTenants).toHaveBeenCalledWith(
        "currentPage=1&perPage=20&search=Seaside"
      );
      expect(screen.getByText("Seaside Residency")).toBeInTheDocument();
      expect(screen.queryByText("Grand Palace Hotel")).not.toBeInTheDocument();
    });

    fireEvent.mouseDown(screen.getByText("Seaside Residency"));
    expect(restaurantInput).toHaveValue("Seaside Residency");
  });

  it("closes the restaurant dropdown when clicking outside onto another field", async () => {
    renderWithClient(
      <UserForm
        initialValues={{ role: "manager" }}
        onCancel={vi.fn()}
        onSubmit={vi.fn()}
      />
    );

    const restaurantInput = screen.getByLabelText(/restaurant/i);
    fireEvent.focus(restaurantInput);

    await waitFor(() => {
      expect(screen.getByRole("listbox")).toBeInTheDocument();
    });

    fireEvent.mouseDown(screen.getByLabelText(/email/i));

    await waitFor(() => {
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });
  });
});

describe("UserDrawer Component", () => {
  it("renders drawer title, description, and form when open is true", () => {
    renderWithClient(
      <UserDrawer
        open={true}
        onOpenChange={vi.fn()}
      />
    );

    expect(screen.getByText("Create User")).toBeInTheDocument();
    expect(
      screen.getByText("Fill in the user details below to create a new user account.")
    ).toBeInTheDocument();
    expect(screen.getByTestId("user-form")).toBeInTheDocument();
  });
});


import React from "react";
import { useForm } from "@tanstack/react-form";
import { AlertCircle, Loader2, Save, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RestaurantSearchField } from "./RestaurantSearchField";
import { validateField, validateUserForm } from "./userFormSchema";

const ROLE_OPTIONS = [
  { value: "admin", label: "Admin" },
  { value: "manager", label: "Manager" },
  { value: "employee", label: "Employee" },
  { value: "customer", label: "Customer" },
];

const ROLE_LABELS = Object.fromEntries(ROLE_OPTIONS.map((r) => [r.value, r.label]));
const LABEL_CLASS = "text-sm font-medium text-neutral-900 dark:text-neutral-100";

function renderInput(field, { label, placeholder, type = "text", autoComplete = "off", disabled }) {
  const error = field.state.meta.errors[0];
  return (
    <Field data-invalid={Boolean(error) || undefined} className="gap-2">
      <FieldLabel htmlFor={field.name} className={LABEL_CLASS}>
        {label}
      </FieldLabel>
      <Input
        id={field.name}
        name={field.name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        disabled={disabled}
        value={field.state.value}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        aria-invalid={Boolean(error) || undefined}
      />
      {error && <FieldError className="text-xs font-medium mt-0.5">{error}</FieldError>}
    </Field>
  );
}

export function UserForm({
  initialValues,
  onSubmit,
  onCancel,
  isSubmitting = false,
  mode = "create",
}) {
  const isEdit = mode === "edit";

  // 1. Single source of truth for all form values & submit normalization
  const form = useForm({
    defaultValues: {
      firstName: initialValues?.firstName || "",
      lastName: initialValues?.lastName || "",
      email: initialValues?.email || "",
      role: initialValues?.role || "",
      tenantId: initialValues?.tenantId || initialValues?.restaurantId || "",
      password: "",
      confirmPassword: "",
    },
    validators: {
      onSubmit: ({ value }) => validateUserForm(value, { isEdit }),
    },
    onSubmit: async ({ value }) => {
      const isManager = value.role.toLowerCase() === "manager";
      const tenantId = isManager ? value.tenantId || null : null;
      const payload = { ...value, tenantId, restaurantId: tenantId };

      if (isEdit && !payload.password) {
        delete payload.password;
        delete payload.confirmPassword;
      }

      await onSubmit?.(payload);
    },
  });

  return (
    <form
      data-testid="user-form"
      autoComplete="off"
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
      className="space-y-6"
    >
      {/* Basic info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <form.Field
          name="firstName"
          validators={{ onChange: ({ value }) => validateField("firstName", value) }}
        >
          {(field) => renderInput(field, { label: "First name", placeholder: "First name", disabled: isSubmitting })}
        </form.Field>

        <form.Field
          name="lastName"
          validators={{ onChange: ({ value }) => validateField("lastName", value) }}
        >
          {(field) => renderInput(field, { label: "Last name", placeholder: "Last name", disabled: isSubmitting })}
        </form.Field>
      </div>

      <form.Field
        name="email"
        validators={{ onChange: ({ value }) => validateField("email", value) }}
      >
        {(field) =>
          renderInput(field, {
            label: "Email",
            type: "email",
            placeholder: "name@company.com",
            disabled: isSubmitting,
          })
        }
      </form.Field>

      {/* Password fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <form.Field
          name="password"
          validators={{
            onChange: ({ value }) => validateField("password", value, undefined, { isEdit }),
          }}
        >
          {(field) =>
            renderInput(field, {
              label: isEdit ? "New password (optional)" : "Password",
              type: "password",
              placeholder: "••••••••",
              autoComplete: "new-password",
              disabled: isSubmitting,
            })
          }
        </form.Field>

        <form.Field
          name="confirmPassword"
          validators={{
            onChange: ({ value, fieldApi }) =>
              validateField(
                "confirmPassword",
                value,
                { password: fieldApi.form.getFieldValue("password") },
                { isEdit }
              ),
          }}
        >
          {(field) =>
            renderInput(field, {
              label: "Confirm password",
              type: "password",
              placeholder: "••••••••",
              autoComplete: "new-password",
              disabled: isSubmitting,
            })
          }
        </form.Field>
      </div>

      {/* Role select */}
      <form.Field
        name="role"
        validators={{ onChange: ({ value }) => validateField("role", value) }}
      >
        {(field) => {
          const error = field.state.meta.errors[0];
          return (
            <Field data-invalid={Boolean(error) || undefined} className="gap-2">
              <FieldLabel htmlFor="role" className={LABEL_CLASS}>
                Select role
              </FieldLabel>
              <Select
                value={field.state.value || ""}
                onValueChange={(nextRole = "") => {
                  field.handleChange(nextRole);
                  if (nextRole.toLowerCase() !== "manager") {
                    form.setFieldValue("tenantId", "");
                  }
                }}
                disabled={isSubmitting}
              >
                <SelectTrigger
                  id="role"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(error) || undefined}
                  className="w-full"
                >
                  <SelectValue placeholder="Select role">
                    {ROLE_LABELS[field.state.value] || "Select role"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent align="start">
                  {ROLE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {error && <FieldError className="text-xs font-medium mt-0.5">{error}</FieldError>}
            </Field>
          );
        }}
      </form.Field>

      {/* Restaurant search — shown only when Role is Manager */}
      <form.Subscribe selector={(state) => state.values.role}>
        {(role) => {
          if (String(role || "").toLowerCase() !== "manager") return null;
          const initialName =
            initialValues?.role?.toLowerCase() === "manager" && form.getFieldValue("tenantId")
              ? initialValues?.tenant?.name || ""
              : "";
          return (
            <form.Field
              name="tenantId"
              validators={{ onChange: ({ value }) => validateField("tenantId", value) }}
            >
              {(field) => (
                <RestaurantSearchField
                  value={field.state.value}
                  initialName={initialName}
                  onChange={field.handleChange}
                  error={field.state.meta.errors[0]}
                  disabled={isSubmitting}
                />
              )}
            </form.Field>
          );
        }}
      </form.Subscribe>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-6 mt-2 border-t border-neutral-200/80 dark:border-neutral-800">
        <Button
          type="button"
          variant="secondary"
          size="medium"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="medium"
          leadingIcon={isSubmitting ? undefined : Save}
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          aria-label="Save"
        >
          {isSubmitting ? (
            <>
              <Loader2 aria-hidden="true" strokeWidth={2.25} className="size-4 animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            "Save"
          )}
        </Button>
      </div>
    </form>
  );
}

export function UserDrawer({
  open,
  onOpenChange,
  trigger,
  onSubmit,
  isSubmitting = false,
  error,
  initialValues,
  mode = "create",
}) {
  const isEdit = mode === "edit";
  // Key resets the form cleanly whenever the drawer opens for a create/edit target
  const formKey = `${mode}-${initialValues?.id ?? "new"}-${open ? "open" : "closed"}`;

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      {trigger}
      <DrawerContent className="data-[swipe-axis=x]:sm:[--drawer-content-width:34rem] data-[swipe-axis=x]:md:[--drawer-content-width:36rem] max-w-[95vw] flex flex-col h-full max-h-screen bg-white dark:bg-neutral-900">
        <DrawerHeader className="flex-row items-start justify-between gap-4 px-7 py-6 border-b border-neutral-200/80 dark:border-neutral-800 text-left">
          <div className="min-w-0">
            <DrawerTitle className="text-base font-semibold tracking-tight text-balance text-neutral-950 dark:text-white">
              {isEdit ? "Edit User" : "Create User"}
            </DrawerTitle>
            <DrawerDescription className="text-sm text-pretty text-neutral-500 dark:text-neutral-400 mt-1">
              {isEdit
                ? "Update the user details below. Leave the new password blank to keep the current password."
                : "Fill in the user details below to create a new user account."}
            </DrawerDescription>
          </div>
          <DrawerClose
            aria-label="Close drawer"
            className="relative size-8 rounded-lg border border-neutral-200/80 dark:border-neutral-700 bg-white dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 flex items-center justify-center shrink-0 transition-colors duration-150 after:absolute after:top-1/2 after:left-1/2 after:size-10 after:-translate-1/2 cursor-pointer"
          >
            <X aria-hidden="true" strokeWidth={2.15} className="size-4" />
          </DrawerClose>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto px-7 py-6 pb-16">
          {error && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-[10px] bg-red-50/90 dark:bg-red-950/30 ring-1 ring-inset ring-red-200 dark:ring-red-900/50 text-red-700 dark:text-red-300 text-sm font-medium text-pretty flex items-start gap-2.5"
            >
              <AlertCircle
                aria-hidden="true"
                strokeWidth={2.15}
                className="size-4 text-red-500 shrink-0 mt-0.5"
              />
              <span>{error}</span>
            </div>
          )}

          <UserForm
            key={formKey}
            initialValues={initialValues}
            mode={mode}
            onSubmit={async (values) => {
              try {
                await onSubmit?.(values);
                onOpenChange?.(false);
              } catch {
                // Parent mutation handles error banner and keeps drawer open
              }
            }}
            onCancel={() => onOpenChange?.(false)}
            isSubmitting={isSubmitting}
          />
        </div>
      </DrawerContent>
    </Drawer>
  );
}

export default UserForm;

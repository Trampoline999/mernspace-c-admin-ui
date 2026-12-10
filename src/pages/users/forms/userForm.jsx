import React, { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  ChevronsUpDown,
  Loader2,
  Save,
  Search,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Field as FieldWrapper, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import useDebounce from "@/hooks/useDebounce.js";
import { getTenants } from "@/http/api";
import { validateField, validateUserForm } from "./userFormSchema";

const ROLE_OPTIONS = [
  { value: "admin", label: "Admin" },
  { value: "manager", label: "Manager" },
  { value: "employee", label: "Employee" },
  { value: "customer", label: "Customer" },
];

const ROLE_LABEL_MAP = Object.fromEntries(ROLE_OPTIONS.map((r) => [r.value, r.label]));

const MotionDiv = motion.div;
const MotionSpan = motion.span;
const EASE_OUT = [0.23, 1, 0.32, 1];

const labelClass = "text-sm font-medium text-neutral-900 dark:text-neutral-100";

function TextField({
  fieldComponent,
  name,
  label,
  placeholder,
  type = "text",
  autoComplete = "off",
  disabled = false,
  validators,
  isEdit = false,
}) {
  const FormField = fieldComponent;
  return (
    <FormField
      name={name}
      validators={
        validators || {
          onChange: ({ value }) => validateField(name, value, undefined, { isEdit }),
        }
      }
    >
      {(field) => {
        const error = field.state.meta.errors[0];
        return (
          <FieldWrapper data-invalid={Boolean(error) || undefined} className="gap-2">
            <FieldLabel htmlFor={field.name} className={labelClass}>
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
          </FieldWrapper>
        );
      }}
    </FormField>
  );
}

function RestaurantSearchField({ fieldComponent, initialLabel = "", disabled = false }) {
  const FormField = fieldComponent;
  const [searchTerm, setSearchTerm] = useState(initialLabel);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const debouncedSearch = useDebounce(searchTerm, 300);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    // Capture phase ensures clicks inside Drawer/Select controls still dismiss the listbox
    document.addEventListener("pointerdown", closeOnOutsideClick, true);
    document.addEventListener("mousedown", closeOnOutsideClick, true);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick, true);
      document.removeEventListener("mousedown", closeOnOutsideClick, true);
    };
  }, []);

  const { data: fetched = [], isFetching, isError } = useQuery({
    queryKey: ["tenants", "search", debouncedSearch],
    queryFn: async () => {
      const params = new URLSearchParams({ currentPage: "1", perPage: "20" });
      if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
      const response = await getTenants(params.toString());
      return response?.data?.data || response?.data?.tenants || [];
    },
    enabled: isOpen || Boolean(debouncedSearch.trim()),
  });

  const restaurants = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    if (!query) return fetched;
    return fetched.filter((item) =>
      String(item.name || item.label || "").toLowerCase().includes(query)
    );
  }, [fetched, debouncedSearch]);

  const iconMotion = shouldReduceMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.15 },
      }
    : {
        initial: { opacity: 0, scale: 0.25, filter: "blur(4px)" },
        animate: { opacity: 1, scale: 1, filter: "blur(0px)" },
        exit: { opacity: 0, scale: 0.25, filter: "blur(4px)" },
        transition: { type: "spring", duration: 0.3, bounce: 0 },
      };

  const iconKey = isFetching ? "loading" : searchTerm ? "clear" : "idle";

  return (
    <FormField
      name="tenantId"
      validators={{
        onChange: ({ value }) => validateField("tenantId", value),
      }}
    >
      {(field) => {
        const error = field.state.meta.errors[0];
        return (
          <FieldWrapper data-invalid={Boolean(error) || undefined} className="gap-2">
            <FieldLabel htmlFor="restaurant-search" className={labelClass}>
              Restaurant
            </FieldLabel>
            <div
              ref={containerRef}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) {
                  setIsOpen(false);
                }
              }}
              className="relative"
            >
              <div className="relative">
                <Search
                  aria-hidden="true"
                  strokeWidth={2}
                  className="size-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                />
                <Input
                  id="restaurant-search"
                  type="text"
                  role="combobox"
                  aria-expanded={isOpen}
                  aria-controls="restaurant-search-listbox"
                  aria-autocomplete="list"
                  autoComplete="off"
                  disabled={disabled}
                  placeholder="Search restaurant..."
                  value={searchTerm}
                  onFocus={() => setIsOpen(true)}
                  onChange={(e) => {
                    const next = e.target.value;
                    setSearchTerm(next);
                    if (field.state.value) field.handleChange("");
                    setIsOpen(true);
                  }}
                  aria-invalid={Boolean(error) || undefined}
                  className="pl-9 pr-9"
                />

                <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center text-neutral-400">
                  <AnimatePresence initial={false} mode="popLayout">
                    <MotionSpan
                      key={iconKey}
                      {...iconMotion}
                      className="flex items-center justify-center"
                    >
                      {iconKey === "loading" ? (
                        <Loader2
                          aria-hidden="true"
                          strokeWidth={2.2}
                          className="size-4 animate-spin text-neutral-500 pointer-events-none"
                        />
                      ) : iconKey === "clear" ? (
                        <button
                          type="button"
                          aria-label="Clear search"
                          disabled={disabled}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            setSearchTerm("");
                            field.handleChange("");
                            setIsOpen(true);
                          }}
                          className="relative size-5 rounded-full bg-neutral-200/80 hover:bg-neutral-300/80 dark:bg-neutral-700 dark:hover:bg-neutral-600 text-neutral-600 dark:text-neutral-200 flex items-center justify-center transition-[transform,background-color] duration-150 ease-[var(--ease-out)] active:scale-[0.96] after:absolute after:-inset-2 cursor-pointer"
                        >
                          <X aria-hidden="true" strokeWidth={2.25} className="size-3" />
                        </button>
                      ) : (
                        <ChevronsUpDown
                          aria-hidden="true"
                          strokeWidth={2}
                          className="size-4 opacity-60 pointer-events-none"
                        />
                      )}
                    </MotionSpan>
                  </AnimatePresence>
                </div>
              </div>

              <AnimatePresence>
                {isOpen && (
                  <MotionDiv
                    id="restaurant-search-listbox"
                    role="listbox"
                    initial={
                      shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.97 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={
                      shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }
                    }
                    transition={{ duration: 0.16, ease: EASE_OUT }}
                    className="absolute left-0 right-0 top-full mt-1.5 z-50 rounded-[14px] border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 p-1 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.12)] dark:shadow-[0_14px_32px_-6px_rgba(0,0,0,0.5)] overflow-hidden origin-top"
                  >
                    <div className="max-h-52 overflow-y-auto space-y-0.5">
                      {isFetching && restaurants.length === 0 ? (
                        <div className="py-5 text-center text-sm text-neutral-400">
                          Searching...
                        </div>
                      ) : isError ? (
                        <div className="py-5 text-center text-sm text-red-500">
                          Failed to load restaurants
                        </div>
                      ) : restaurants.length === 0 ? (
                        <div className="py-5 text-center text-sm text-neutral-400">
                          No restaurants found
                        </div>
                      ) : (
                        restaurants.map((restaurant) => {
                          const rId = String(restaurant.id);
                          const rName = restaurant.name || restaurant.label || "";
                          const isSelected = String(field.state.value) === rId;
                          return (
                            <div
                              key={rId}
                              role="option"
                              aria-selected={isSelected}
                              onMouseDown={(e) => {
                                e.preventDefault();
                                setSearchTerm(rName);
                                field.handleChange(rId);
                                setIsOpen(false);
                              }}
                              className={`flex items-center px-2.5 py-1.5 text-sm rounded-[10px] cursor-pointer transition-[background-color,color] duration-100 ease-out select-none ${
                                isSelected
                                  ? "bg-neutral-100 dark:bg-neutral-800 font-medium text-neutral-950 dark:text-white"
                                  : "text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100/90 dark:hover:bg-neutral-800/70"
                              }`}
                            >
                              <span className="truncate">{rName}</span>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </MotionDiv>
                )}
              </AnimatePresence>
            </div>
            {error && <FieldError className="text-xs font-medium mt-0.5">{error}</FieldError>}
          </FieldWrapper>
        );
      }}
    </FormField>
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
  const initialTenantId = initialValues?.tenantId || initialValues?.restaurantId || "";

  const { Field, handleSubmit } = useForm({
    defaultValues: {
      firstName: initialValues?.firstName || "",
      lastName: initialValues?.lastName || "",
      email: initialValues?.email || "",
      role: initialValues?.role || "",
      tenantId: initialTenantId,
      password: "",
      confirmPassword: "",
    },
    validators: {
      onSubmit: ({ value }) => validateUserForm(value, { isEdit }),
    },
    onSubmit: async ({ value }) => {
      const payload = {
        ...value,
        tenantId: value.tenantId || null,
        restaurantId: value.tenantId || null,
      };

      // The update endpoint leaves the existing password unchanged when no
      // replacement password is supplied.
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
        handleSubmit();
      }}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <TextField
          fieldComponent={Field}
          name="firstName"
          label="First name"
          placeholder="First name"
          disabled={isSubmitting}
          isEdit={isEdit}
        />
        <TextField
          fieldComponent={Field}
          name="lastName"
          label="Last name"
          placeholder="Last name"
          disabled={isSubmitting}
          isEdit={isEdit}
        />
      </div>

      <TextField
        fieldComponent={Field}
        name="email"
        label="Email"
        type="email"
        placeholder="name@company.com"
        disabled={isSubmitting}
        isEdit={isEdit}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <TextField
          fieldComponent={Field}
          name="password"
          label={isEdit ? "New password (optional)" : "Password"}
          type="password"
          placeholder="••••••••"
          autoComplete="new-password"
          disabled={isSubmitting}
          isEdit={isEdit}
        />
        <TextField
          fieldComponent={Field}
          name="confirmPassword"
          label="Confirm password"
          type="password"
          placeholder="••••••••"
          autoComplete="new-password"
          disabled={isSubmitting}
          validators={{
            onChange: ({ value, fieldApi }) =>
              validateField(
                "confirmPassword",
                value,
                { password: fieldApi.form.getFieldValue("password") },
                { isEdit }
              ),
          }}
          isEdit={isEdit}
        />
      </div>

      <Field
        name="role"
        validators={{ onChange: ({ value }) => validateField("role", value) }}
      >
        {(field) => {
          const error = field.state.meta.errors[0];
          const selectedRoleLabel = ROLE_LABEL_MAP[field.state.value];
          return (
            <FieldWrapper data-invalid={Boolean(error) || undefined} className="gap-2">
              <FieldLabel htmlFor="role" className={labelClass}>
                Select role
              </FieldLabel>
              <Select
                value={field.state.value || ""}
                onValueChange={(val) => field.handleChange(val ?? "")}
                disabled={isSubmitting}
              >
                <SelectTrigger
                  id="role"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(error) || undefined}
                  className="w-full"
                >
                  <SelectValue placeholder="Select role">
                    {selectedRoleLabel || "Select role"}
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
            </FieldWrapper>
          );
        }}
      </Field>

      <RestaurantSearchField
        fieldComponent={Field}
        initialLabel={initialValues?.tenant?.name || ""}
        disabled={isSubmitting}
      />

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
  const [formKey, setFormKey] = useState(0);
  const isEdit = mode === "edit";

  useEffect(() => {
    if (open) {
      // Intentional remount counter: resets the form each time the drawer opens
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormKey((prev) => prev + 1);
    }
  }, [open]);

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
            className="relative size-8 rounded-lg border border-neutral-200/80 dark:border-neutral-700 bg-white dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 flex items-center justify-center shrink-0 transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.98] after:absolute after:top-1/2 after:left-1/2 after:size-10 after:-translate-1/2 cursor-pointer"
          >
            <X aria-hidden="true" strokeWidth={2.15} className="size-4" />
          </DrawerClose>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto px-7 py-6 pb-16">
          {error && (
            <div
              role="alert"
              className="animate-field-error mb-4 p-3 rounded-[10px] bg-red-50/90 dark:bg-red-950/30 ring-1 ring-inset ring-red-200 dark:ring-red-900/50 text-red-700 dark:text-red-300 text-sm font-medium text-pretty flex items-start gap-2.5"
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
                // Parent mutation onError surfaces the error banner and keeps the drawer open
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

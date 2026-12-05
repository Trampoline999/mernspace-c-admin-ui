import React, { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  ChevronsUpDown,
  Loader2,
  Save,
  Search,
  ShieldCheck,
  Store,
  User,
  UserPlus,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

const MotionDiv = motion.div;
const MotionSpan = motion.span;
const EASE_OUT = [0.23, 1, 0.32, 1];

const labelClass = "text-xs font-medium text-neutral-600 dark:text-neutral-400";
const controlClass =
  "w-full h-10 rounded-lg border border-neutral-200/85 dark:border-neutral-700/80 bg-neutral-50/70 dark:bg-neutral-900/80 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 shadow-none transition-[background-color,border-color,box-shadow,color] duration-150 ease-[var(--ease-out)] hover:border-neutral-300/90 dark:hover:border-neutral-600/80 focus-visible:bg-white dark:focus-visible:bg-neutral-900 focus-visible:border-[#F65F42]/55 focus-visible:ring-3 focus-visible:ring-[#F65F42]/12 aria-invalid:bg-red-50/40 dark:aria-invalid:bg-red-950/20 aria-invalid:border-destructive/80 aria-invalid:ring-3 aria-invalid:ring-destructive/15 disabled:opacity-60 disabled:cursor-not-allowed";

function FormSection({ title, icon, iconTone, children }) {
  return (
    <Card className="bg-white dark:bg-neutral-900 rounded-xl shadow-[var(--shadow-border)] border-0 p-5 gap-4 overflow-visible">
      <CardHeader className="p-0 pb-3 border-b border-neutral-100 dark:border-neutral-800/80 flex flex-row items-center gap-2.5">
        <span
          aria-hidden="true"
          className={`w-7 h-7 rounded-lg ring-1 flex items-center justify-center shrink-0 ${iconTone}`}
        >
          {icon}
        </span>
        <CardTitle className="text-[15px] font-semibold text-balance text-neutral-900 dark:text-neutral-100">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0 space-y-4">{children}</CardContent>
    </Card>
  );
}

function TextField({
  fieldComponent,
  name,
  label,
  type = "text",
  autoComplete = "off",
  disabled = false,
  validators,
}) {
  const FormField = fieldComponent;
  return (
    <FormField
      name={name}
      validators={
        validators || {
          onChange: ({ value }) => validateField(name, value),
        }
      }
    >
      {(field) => {
        const error = field.state.meta.errors[0];
        return (
          <FieldWrapper data-invalid={Boolean(error) || undefined}>
            <FieldLabel htmlFor={field.name} className={labelClass}>
              {label}
            </FieldLabel>
            <Input
              id={field.name}
              name={field.name}
              type={type}
              autoComplete={autoComplete}
              disabled={disabled}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              aria-invalid={Boolean(error) || undefined}
              className={controlClass}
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
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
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
      validators={{ onChange: ({ value }) => validateField("tenantId", value) }}
    >
      {(field) => {
        const error = field.state.meta.errors[0];
        return (
          <FieldWrapper data-invalid={Boolean(error) || undefined}>
            <FieldLabel htmlFor={field.name} className={labelClass}>
              Restaurant
            </FieldLabel>
            <div ref={containerRef} className="relative w-full">
              <div className="relative">
                <Search
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                />
                <Input
                  id={field.name}
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded={isOpen}
                  aria-controls="restaurant-search-listbox"
                  autoComplete="off"
                  disabled={disabled}
                  placeholder="Search restaurant..."
                  value={searchTerm}
                  onFocus={() => setIsOpen(true)}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    field.handleChange("");
                    setIsOpen(true);
                  }}
                  onKeyDown={(e) => e.key === "Escape" && setIsOpen(false)}
                  onBlur={() => {
                    field.handleBlur();
                    setIsOpen(false);
                  }}
                  aria-invalid={Boolean(error) || undefined}
                  className={`${controlClass} pl-9 pr-9`}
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
                          strokeWidth={1.75}
                          className="w-4 h-4 animate-spin text-neutral-500 pointer-events-none"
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
                          className="relative w-5 h-5 rounded-full bg-neutral-200/80 hover:bg-neutral-300/80 dark:bg-neutral-700 dark:hover:bg-neutral-600 text-neutral-600 dark:text-neutral-200 flex items-center justify-center transition-[transform,background-color] duration-150 ease-[var(--ease-out)] active:scale-[0.96] after:absolute after:-inset-2 cursor-pointer"
                        >
                          <X aria-hidden="true" strokeWidth={2} className="w-3 h-3" />
                        </button>
                      ) : (
                        <ChevronsUpDown
                          aria-hidden="true"
                          strokeWidth={1.75}
                          className="w-4 h-4 opacity-60 pointer-events-none"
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
                    style={{ transformOrigin: "top center" }}
                    className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 rounded-xl bg-white dark:bg-neutral-900 p-1 text-popover-foreground shadow-[0_10px_28px_-6px_rgba(0,0,0,0.1),0_0_0_1px_rgba(0,0,0,0.06)] dark:shadow-[0_12px_28px_-4px_rgba(0,0,0,0.45),0_0_0_1px_rgba(255,255,255,0.1)] overflow-hidden"
                  >
                    <div className="max-h-56 overflow-y-auto space-y-0.5">
                      {isError ? (
                        <div className="py-3 px-4 text-xs text-destructive text-pretty text-center">
                          Failed to load restaurants.
                        </div>
                      ) : restaurants.length === 0 && !isFetching ? (
                        <div className="py-3 px-4 text-xs text-neutral-500 text-pretty text-center">
                          No restaurants found.
                        </div>
                      ) : (
                        restaurants.map((restaurant) => {
                          const rId = String(restaurant.id || restaurant.value);
                          const rName = restaurant.name || restaurant.label;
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
                              className={`flex items-center px-3.5 py-2 text-sm rounded-lg cursor-pointer transition-[background-color,color] duration-100 ease-out select-none ${
                                isSelected
                                  ? "bg-neutral-200/70 dark:bg-neutral-800 font-medium text-neutral-950 dark:text-white"
                                  : "text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800/70"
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
}) {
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
      onSubmit: ({ value }) => validateUserForm(value),
    },
    onSubmit: async ({ value }) => {
      await onSubmit?.({ ...value, restaurantId: value.tenantId });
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
      <FormSection
        title="Basic info"
        icon={<User strokeWidth={1.75} className="w-3.5 h-3.5" />}
        iconTone="bg-gradient-to-br from-rose-50 to-orange-100/80 text-[#F65F42] ring-[#F65F42]/12 dark:from-rose-950/60 dark:to-orange-950/50 dark:text-orange-300"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField
            fieldComponent={Field}
            name="firstName"
            label="First name"
            disabled={isSubmitting}
          />
          <TextField
            fieldComponent={Field}
            name="lastName"
            label="Last name"
            disabled={isSubmitting}
          />
        </div>
        <TextField
          fieldComponent={Field}
          name="email"
          label="Email"
          type="email"
          disabled={isSubmitting}
        />
      </FormSection>

      <FormSection
        title="Security info"
        icon={<ShieldCheck strokeWidth={1.75} className="w-3.5 h-3.5" />}
        iconTone="bg-gradient-to-br from-sky-50 to-blue-100/80 text-sky-600 ring-sky-500/12 dark:from-sky-950/60 dark:to-blue-950/50 dark:text-sky-300"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField
            fieldComponent={Field}
            name="password"
            label="Password"
            type="password"
            autoComplete="new-password"
            disabled={isSubmitting}
          />
          <TextField
            fieldComponent={Field}
            name="confirmPassword"
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            disabled={isSubmitting}
            validators={{
              onChange: ({ value, fieldApi }) =>
                validateField("confirmPassword", value, {
                  password: fieldApi.form.getFieldValue("password"),
                }),
            }}
          />
        </div>
      </FormSection>

      <FormSection
        title="Roles"
        icon={<Store strokeWidth={1.75} className="w-3.5 h-3.5" />}
        iconTone="bg-gradient-to-br from-emerald-50 to-teal-100/80 text-emerald-600 ring-emerald-500/12 dark:from-emerald-950/60 dark:to-teal-950/50 dark:text-emerald-300"
      >
        <Field
          name="role"
          validators={{ onChange: ({ value }) => validateField("role", value) }}
        >
          {(field) => {
            const error = field.state.meta.errors[0];
            return (
              <FieldWrapper data-invalid={Boolean(error) || undefined}>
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
                    className={controlClass}
                  >
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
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
      </FormSection>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={isSubmitting}
          className="px-4"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="brand"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          aria-label="Save"
          className="pl-4 pr-4.5 min-w-22"
        >
          {isSubmitting ? (
            <Loader2
              aria-hidden="true"
              strokeWidth={2}
              className="w-3.5 h-3.5 animate-spin text-white !text-white"
            />
          ) : (
            <Save aria-hidden="true" strokeWidth={2} className="w-3.5 h-3.5 text-white !text-white" />
          )}
          <span className="text-white !text-white">{isSubmitting ? "Saving..." : "Save"}</span>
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
}) {
  const [formKey, setFormKey] = useState(0);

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
      <DrawerContent className="data-[swipe-axis=x]:sm:[--drawer-content-width:30rem] data-[swipe-axis=x]:md:[--drawer-content-width:32rem] max-w-[95vw] flex flex-col h-full max-h-screen">
        <DrawerHeader className="flex-row items-start justify-between gap-4 px-6 py-4.5 bg-white dark:bg-neutral-900 border-b border-neutral-100 dark:border-neutral-800 text-left">
          <div className="flex items-start gap-3.5 min-w-0">
            <span
              aria-hidden="true"
              className="w-10 h-10 rounded-lg bg-gradient-to-br from-rose-50 to-orange-100/80 text-[#F65F42] ring-1 ring-[#F65F42]/12 dark:from-rose-950/60 dark:to-orange-950/50 dark:text-orange-300 flex items-center justify-center shrink-0 mt-0.5"
            >
              <UserPlus strokeWidth={1.75} className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <DrawerTitle className="text-base font-semibold tracking-tight text-balance text-neutral-950 dark:text-white">
                Create User
              </DrawerTitle>
              <DrawerDescription className="text-xs text-pretty text-neutral-500 dark:text-neutral-400 mt-0.5 leading-relaxed">
                Fill in the user details below to create a new user account.
              </DrawerDescription>
            </div>
          </div>
          <DrawerClose
            aria-label="Close drawer"
            className="relative w-8 h-8 rounded-lg bg-neutral-100/90 hover:bg-neutral-200/80 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 flex items-center justify-center shrink-0 transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.96] after:absolute after:top-1/2 after:left-1/2 after:size-10 after:-translate-1/2 cursor-pointer"
          >
            <X aria-hidden="true" strokeWidth={1.75} className="w-4 h-4" />
          </DrawerClose>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto px-6 py-5 pb-16 bg-neutral-50/80 dark:bg-neutral-950/60">
          {error && (
            <div
              role="alert"
              className="animate-field-error mb-4 p-3.5 rounded-xl bg-red-50/90 dark:bg-red-950/30 border border-red-200/80 dark:border-red-900/50 text-red-700 dark:text-red-300 text-sm font-medium text-pretty flex items-start gap-2.5 shadow-2xs"
            >
              <AlertCircle
                aria-hidden="true"
                strokeWidth={1.75}
                className="w-4 h-4 text-red-500 shrink-0 mt-0.5"
              />
              <span>{error}</span>
            </div>
          )}
          <UserForm
            key={formKey}
            isSubmitting={isSubmitting}
            onSubmit={async (values) => {
              try {
                await onSubmit?.(values);
                onOpenChange?.(false);
              } catch {
                // Keep drawer open with entered values when submit rejects
              }
            }}
            onCancel={() => onOpenChange?.(false)}
          />
        </div>
      </DrawerContent>
    </Drawer>
  );
}

export default UserForm;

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
import { validateTenantField, validateTenantForm } from "./tenantFormSchema";

const LABEL_CLASS = "text-sm font-medium text-neutral-900 dark:text-neutral-100";

export function TenantForm({
  initialValues,
  onSubmit,
  onCancel,
  isSubmitting = false,
}) {
  const form = useForm({
    defaultValues: {
      name: initialValues?.name || "",
      address: initialValues?.address || "",
    },
    validators: {
      onSubmit: ({ value }) => validateTenantForm(value),
    },
    onSubmit: async ({ value }) => {
      await onSubmit?.(value);
    },
  });

  return (
    <form
      data-testid="tenant-form"
      autoComplete="off"
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
      className="space-y-6"
    >
      <p className="text-xs font-medium uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
        Restaurant details
      </p>

      {/* Restaurant Name Field */}
      <form.Field
        name="name"
        validators={{
          onChange: ({ value }) => validateTenantField("name", value),
        }}
      >
        {(field) => {
          const hasError = field.state.meta.errors.length > 0;
          return (
            <Field data-invalid={hasError || undefined} className="gap-2">
              <FieldLabel htmlFor={field.name} className={LABEL_CLASS}>
                Restaurant name
              </FieldLabel>
              <Input
                id={field.name}
                name={field.name}
                placeholder="e.g. Grand Palace Hotel"
                autoComplete="off"
                disabled={isSubmitting}
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                aria-invalid={hasError || undefined}
              />
              {hasError && <FieldError>{field.state.meta.errors[0]}</FieldError>}
            </Field>
          );
        }}
      </form.Field>

      {/* Address Field */}
      <form.Field
        name="address"
        validators={{
          onChange: ({ value }) => validateTenantField("address", value),
        }}
      >
        {(field) => {
          const hasError = field.state.meta.errors.length > 0;
          return (
            <Field data-invalid={hasError || undefined} className="gap-2">
              <FieldLabel htmlFor={field.name} className={LABEL_CLASS}>
                Address
              </FieldLabel>
              <Input
                id={field.name}
                name={field.name}
                placeholder="Street address, city"
                autoComplete="off"
                disabled={isSubmitting}
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                aria-invalid={hasError || undefined}
              />
              {hasError && <FieldError>{field.state.meta.errors[0]}</FieldError>}
            </Field>
          );
        }}
      </form.Field>

      {/* Form Action Buttons */}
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

export function TenantDrawer({
  open,
  onOpenChange,
  trigger,
  onSubmit,
  onSuccess,
  isSubmitting = false,
  error,
  initialValues,
  mode = "create",
}) {
  const isEdit = mode === "edit";
  const formKey = `${mode}-${initialValues?.id ?? "new"}-${open ? "open" : "closed"}`;
  const submitHandler = onSubmit || onSuccess;

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      {trigger}
      <DrawerContent className="data-[swipe-axis=x]:sm:[--drawer-content-width:34rem] data-[swipe-axis=x]:md:[--drawer-content-width:36rem] max-w-[95vw] flex flex-col h-full max-h-screen bg-white dark:bg-neutral-900">
        <DrawerHeader className="flex-row items-start justify-between gap-4 px-7 py-6 border-b border-neutral-200/80 dark:border-neutral-800 text-left">
          <div className="min-w-0">
            <DrawerTitle className="text-base font-semibold tracking-tight text-balance text-neutral-950 dark:text-white">
              {isEdit ? "Edit Restaurant" : "Create Restaurant"}
            </DrawerTitle>
            <DrawerDescription className="text-sm text-pretty text-neutral-500 dark:text-neutral-400 mt-1">
              {isEdit
                ? "Update the restaurant details below."
                : "Fill in the details below to create a new restaurant."}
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

          <TenantForm
            key={formKey}
            initialValues={initialValues}
            onSubmit={async (values) => {
              try {
                await submitHandler?.(values);
                onOpenChange?.(false);
              } catch {
                // Parent mutation surfaces error alert and keeps drawer open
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

export default TenantForm;

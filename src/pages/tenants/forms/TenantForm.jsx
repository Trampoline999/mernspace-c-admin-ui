import React, { useEffect, useState } from "react";
import { useForm } from "@tanstack/react-form";
import { Save, Store, X } from "lucide-react";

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
import {
  Field,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  validateTenantField,
  validateTenantForm,
} from "./tenantFormSchema";

const cardClassName =
  "bg-white dark:bg-neutral-900 rounded-xl shadow-[var(--shadow-border)] border-0 p-5 gap-4";
const cardHeaderClassName =
  "p-0 pb-3 border-b border-neutral-100 dark:border-neutral-800/80 flex flex-row items-center gap-2.5";
const cardTitleClassName =
  "text-[15px] font-semibold text-balance text-neutral-900 dark:text-neutral-100";
const fieldLabelClassName =
  "text-xs font-medium text-neutral-600 dark:text-neutral-400";
const inputClassName =
  "h-10 rounded-lg border-neutral-200/85 dark:border-neutral-700/80 bg-neutral-50/70 dark:bg-neutral-900/80 text-sm shadow-none focus-visible:bg-white dark:focus-visible:bg-neutral-900 focus-visible:border-[#F65F42]/50 focus-visible:ring-3 focus-visible:ring-[#F65F42]/12";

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
      <Card className={cardClassName}>
        <CardHeader className={cardHeaderClassName}>
          <span
            aria-hidden="true"
            className="w-7 h-7 rounded-lg bg-gradient-to-br from-rose-50 to-orange-100/80 text-[#F65F42] ring-1 ring-[#F65F42]/12 dark:from-rose-950/60 dark:to-orange-950/50 dark:text-orange-300 flex items-center justify-center shrink-0"
          >
            <Store strokeWidth={1.75} className="w-3.5 h-3.5" />
          </span>
          <CardTitle className={cardTitleClassName}>Restaurant details</CardTitle>
        </CardHeader>
        <CardContent className="p-0 space-y-4">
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
                <Field data-invalid={hasError || undefined}>
                  <FieldLabel
                    htmlFor={field.name}
                    className={fieldLabelClassName}
                  >
                    Restaurant name
                  </FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    autoComplete="off"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={hasError || undefined}
                    className={inputClassName}
                  />
                  {hasError && (
                    <FieldError>{field.state.meta.errors[0]}</FieldError>
                  )}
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
                <Field data-invalid={hasError || undefined}>
                  <FieldLabel
                    htmlFor={field.name}
                    className={fieldLabelClassName}
                  >
                    Address
                  </FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    autoComplete="off"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={hasError || undefined}
                    className={inputClassName}
                  />
                  {hasError && (
                    <FieldError>{field.state.meta.errors[0]}</FieldError>
                  )}
                </Field>
              );
            }}
          </form.Field>
        </CardContent>
      </Card>

      {/* Form Action Buttons */}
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
          className="pl-4 pr-4.5"
        >
          <Save aria-hidden="true" strokeWidth={2} className="w-3.5 h-3.5 text-white !text-white" />
          <span className="text-white !text-white">Save</span>
        </Button>
      </div>
    </form>
  );
}

export function TenantDrawer({
  open,
  onOpenChange,
  trigger,
  onSuccess,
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
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      swipeDirection="right"
    >
      {trigger}
      <DrawerContent className="data-[swipe-axis=x]:sm:[--drawer-content-width:30rem] data-[swipe-axis=x]:md:[--drawer-content-width:32rem] max-w-[95vw] flex flex-col h-full max-h-screen">
        <DrawerHeader className="flex-row items-start justify-between gap-4 px-6 py-4.5 bg-white dark:bg-neutral-900 border-b border-neutral-100 dark:border-neutral-800 text-left">
          <div className="flex items-start gap-3.5 min-w-0">
            <span
              aria-hidden="true"
              className="w-10 h-10 rounded-lg bg-gradient-to-br from-rose-50 to-orange-100/80 text-[#F65F42] ring-1 ring-[#F65F42]/12 dark:from-rose-950/60 dark:to-orange-950/50 dark:text-orange-300 flex items-center justify-center shrink-0 mt-0.5"
            >
              <Store strokeWidth={1.75} className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <DrawerTitle className="text-base font-semibold tracking-tight text-balance text-neutral-950 dark:text-white">
                Create Restaurant
              </DrawerTitle>
              <DrawerDescription className="text-xs text-pretty text-neutral-500 dark:text-neutral-400 mt-0.5 leading-relaxed">
                Fill in the details below to create a new restaurant.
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
          <TenantForm
            key={formKey}
            onSubmit={async (values) => {
              await onSuccess?.(values);
              onOpenChange?.(false);
            }}
            onCancel={() => onOpenChange?.(false)}
          />
        </div>
      </DrawerContent>
    </Drawer>
  );
}

export default TenantForm;

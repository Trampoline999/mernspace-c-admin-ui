import { z } from "zod";

/**
 * Shared builder for required, trimmed text fields (e.g. first name, last name).
 */
const createNameSchema = (label) =>
  z
    .string(`${label} is required`)
    .trim()
    .min(1, { error: `${label} is required`, abort: true })
    .min(2, `${label} must be between 2 and 50 characters`)
    .max(50, `${label} must be between 2 and 50 characters`);

/**
 * Individual field schemas so each field rule can be inspected,
 * tested, and debugged independently.
 */
export const userFieldSchemas = {
  firstName: createNameSchema("First name"),
  lastName: createNameSchema("Last name"),

  email: z
    .string("Email is required")
    .trim()
    .min(1, { error: "Email is required", abort: true })
    .email("Invalid email address"),

  role: z
    .string("Please select a role")
    .trim()
    .min(1, "Please select a role"),

  tenantId: z.string().optional(),

  // Passwords are not trimmed so leading/trailing spaces remain meaningful.
  password: z
    .string("Password is required")
    .min(1, { error: "Password is required", abort: true })
    .min(8, "Password should be at least 8 characters"),

  confirmPassword: z
    .string("Confirm password is required")
    .min(1, "Confirm password is required"),
};

/**
 * Shared password-match check used by both single-field and full-form validation.
 * Skips the mismatch check while confirmPassword is still empty so the required error wins.
 */
const doPasswordsMatch = (password, confirmPassword) =>
  !confirmPassword || password === confirmPassword;

/**
 * Full user form schema including cross-field password confirmation.
 */
export const userFormSchema = z
  .object(userFieldSchemas)
  .refine((data) => doPasswordsMatch(data.password, data.confirmPassword), {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

/**
 * Converts Zod validation issues into a `{ [fieldName]: firstErrorMessage }` map.
 */
const formatFieldErrors = (issues) => {
  const fields = {};
  for (const issue of issues) {
    const fieldName = issue.path[0];
    if (fieldName && !fields[fieldName]) {
      fields[fieldName] = issue.message;
    }
  }
  return fields;
};

/**
 * Validates a single field on change using `userFieldSchemas`.
 * Pass `formValues` (e.g. `{ password }`) when validating dependent fields like `confirmPassword`.
 */
export const validateField = (fieldName, value, formValues) => {
  const fieldSchema = userFieldSchemas[fieldName];
  if (!fieldSchema) return undefined;

  const normalizedValue = value ?? (fieldName === "tenantId" ? undefined : "");
  const result = fieldSchema.safeParse(normalizedValue);
  if (!result.success) {
    return result.error.issues[0]?.message;
  }

  if (
    fieldName === "confirmPassword" &&
    !doPasswordsMatch(formValues?.password ?? "", normalizedValue)
  ) {
    return "Passwords do not match";
  }

  return undefined;
};

/**
 * Validates all user form fields on submit and returns TanStack Form's `{ fields }` error shape.
 */
export const validateUserForm = (values) => {
  const result = userFormSchema.safeParse(values);
  if (result.success) return undefined;

  return { fields: formatFieldErrors(result.error.issues) };
};


import { z } from "zod";

export const businessOnboardingSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Business name must be at least 2 characters")
    .max(100, "Business name cannot exceed 100 characters"),

  gstNumber: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .refine(
      (value) =>
        !value ||
        /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(
          value.toUpperCase(),
        ),
      "Please enter a valid GST number",
    ),

  country: z
    .string()
    .trim()
    .min(1, "Please select a country"),

  state: z
    .string()
    .trim()
    .min(1, "Please enter your state"),

  city: z
    .string()
    .trim()
    .min(1, "Please enter your city"),

  postalCode: z
    .string()
    .trim()
    .min(1, "Please enter your PIN code")
    .max(12, "PIN code is too long"),

  description: z
    .string()
    .trim()
    .max(500, "Description cannot exceed 500 characters")
    .optional()
    .or(z.literal("")),
});

export type BusinessOnboardingFormValues = z.infer<
  typeof businessOnboardingSchema
>;

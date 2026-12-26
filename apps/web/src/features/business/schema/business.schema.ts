
import { z } from "zod";

export const businessSettingsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Business name must be at least 2 characters")
    .max(100, "Business name cannot exceed 100 characters"),

  description: z
    .string()
    .max(500, "Description cannot exceed 500 characters")
    .optional(),

  email: z.union([
    z.literal(""),
    z.email("Please enter a valid email address"),
  ]),

  phone: z
    .string()
    .max(20, "Phone number cannot exceed 20 characters")
    .optional(),

  website: z.union([
    z.literal(""),
    z.url("Please enter a valid website URL"),
  ]),

  gstNumber: z
    .string()
    .regex(
      /^$|^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/i,
      "Please enter a valid GST number",
    )
    .optional(),

  country: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  city: z.string().max(100).optional(),
  postalCode: z.string().max(12).optional(),
});

export type BusinessSettingsFormValues = z.infer<
  typeof businessSettingsSchema
>;

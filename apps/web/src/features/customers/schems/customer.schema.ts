
import { z } from "zod";

export const customerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name cannot exceed 100 characters"),

  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),

  email: z.union([
    z.string().trim().email("Enter a valid email"),
    z.literal(""),
  ]).optional(),

  notes: z
    .string()
    .max(500, "Notes cannot exceed 500 characters")
    .optional(),
});

export type CustomerFormInput =
  z.input<typeof customerSchema>;

export type CustomerFormValues =
  z.output<typeof customerSchema>;

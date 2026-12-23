
import { z } from "zod";

export const staffSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name cannot exceed 100 characters"),

  email: z
    .union([
      z.string().trim().email("Enter a valid email"),
      z.literal(""),
    ])
    .optional(),

  phone: z
    .string()
    .trim()
    .max(20, "Phone cannot exceed 20 characters")
    .optional(),

  professionId: z
    .number()
    .int()
    .positive()
    .nullable(),

  serviceIds: z
    .array(z.number().int().positive())
    .default([]),

  isActive: z.boolean().default(true),
});

export type StaffFormInput = z.input<typeof staffSchema>;
export type StaffFormValues = z.output<typeof staffSchema>;

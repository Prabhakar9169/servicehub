
import { z } from "zod";

export const activateTrialSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Business name must be at least 2 characters")
    .max(100, "Business name cannot exceed 100 characters"),

  description: z
    .string()
    .max(500, "Description cannot exceed 500 characters")
    .optional(),

 
email: z
  .string()
  .email("Please enter a valid email address")
  .or(z.literal(""))
  .optional(),

website: z
  .string()
  .refine(
    (value) =>
      value === "" || /^https?:\/\/.+\..+/.test(value),
    "Please enter a valid website URL",
  )
  .optional(),


  phone: z
    .string()
    .max(20, "Phone number cannot exceed 20 characters")
    .optional(),



  planId: z.number().int().min(1, "Please select a valid plan"),
});

export type ActivateTrialFormValues = z.infer<
  typeof activateTrialSchema
>;

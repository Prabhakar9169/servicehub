
import { z } from "zod";

export const serviceSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Service name must be at least 3 characters")
      .max(100, "Service name cannot exceed 100 characters"),

    description: z
      .string()
      .trim()
      .max(500, "Description cannot exceed 500 characters")
      .transform((value) => value || undefined),

    price: z
      .string()
      .trim()
      .min(1, "Price is required")
      .refine(
        (value) =>
          Number.isFinite(Number(value)) && Number(value) >= 0,
        "Enter a valid price",
      )
      .transform(Number),

      isActive: z.boolean(),

    durationValue: z
      .union([z.string(), z.undefined()])
      .transform((value) =>
        value?.trim() ? Number(value) : undefined,
      )
      .pipe(
        z.number().int("Duration must be a whole number").min(1, "Duration must be at least 1").optional(),
      ),

    durationUnit: z
      .union([
        z.enum(["MINUTES", "HOURS", "DAYS"]),
        z.literal(""),
        z.undefined(),
      ])
      .transform((value) => value === "" ? undefined : value),
  })
  .superRefine((data, ctx) => {
    const hasDurationValue = data.durationValue !== undefined;
    const hasDurationUnit = data.durationUnit !== undefined;

    if (hasDurationValue !== hasDurationUnit) {
      ctx.addIssue({
        code: "custom",
        message: "Duration value and unit must be provided together",
        path: hasDurationValue ? ["durationUnit"] : ["durationValue"],
      });
    }
  });

export type ServiceFormInput = z.input<typeof serviceSchema>;
export type ServiceFormValues = z.output<typeof serviceSchema>;


import { z } from "zod";

export const bookingSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Customer name must be at least 2 characters")
    .max(100, "Customer name is too long"),

 customerPhone: z
  .string()
  .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),

  customerEmail: z
    .union([
      z.literal(""),
      z.string().email("Enter a valid email address"),
    ])
    .optional(),

  serviceId: z.coerce.number().int().positive("Please select a service"),

  staffId: z.union([z.coerce.number().int().positive(), z.literal(0)]),

  bookingDate: z.string().min(1, "Please select a date"),

  bookingTime: z.string().min(1, "Please select a time"),

  notes: z.string().max(500, "Notes cannot exceed 500 characters").optional(),
}).superRefine((values, ctx) => {
  const selectedDate = new Date(
    `${values.bookingDate}T${values.bookingTime}`
  );

  if (Number.isNaN(selectedDate.getTime())) {
    ctx.addIssue({
      code: "custom",
      path: ["bookingTime"],
      message: "Please enter a valid date and time",
    });
    return;
  }

  if (selectedDate.getTime() <= Date.now()) {
    ctx.addIssue({
      code: "custom",
      path: ["bookingTime"],
      message: "Booking must be scheduled in the future",
    });
  }
});

export type BookingFormValues = z.infer<typeof bookingSchema>;

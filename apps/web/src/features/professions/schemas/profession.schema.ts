
import { z } from "zod";

export const createProfessionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Profession name must be at least 2 characters")
    .max(100, "Profession name cannot exceed 100 characters"),

  isActive: z.boolean().default(true),
});

export type CreateProfessionInput = z.infer<
  typeof createProfessionSchema
>;

export const updateProfessionSchema = createProfessionSchema.partial();

export type UpdateProfessionInput = z.infer<
  typeof updateProfessionSchema
>;

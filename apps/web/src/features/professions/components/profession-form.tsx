
"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";


import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  createProfessionSchema,
  type CreateProfessionInput,
} from "../schemas/profession.schema";

import type { Profession } from "../api/professions.api";

type ProfessionFormProps = {
  initialData?: Profession;
  onSubmit: (
  data: z.output<typeof createProfessionSchema>
) => void | Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
};

export function ProfessionForm({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting = false,
}: ProfessionFormProps) {
 const {
  register,
  handleSubmit,
  reset,
  formState: { errors },
} = useForm<
  z.input<typeof createProfessionSchema>,
  unknown,
  z.output<typeof createProfessionSchema>
>({
  resolver: zodResolver(createProfessionSchema),
  defaultValues: {
    name: initialData?.name ?? "",
    isActive: initialData?.isActive ?? true,
  },
});

  useEffect(() => {
    reset({
      name: initialData?.name ?? "",
      isActive: initialData?.isActive ?? true,
    });
  }, [initialData, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="name">Profession Name</Label>

        <Input
          id="name"
          placeholder="e.g. Electrician, Plumber, Technician"
          {...register("name")}
          disabled={isSubmitting}
        />

        {errors.name && (
          <p className="text-sm text-destructive">
            {errors.name.message}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between rounded-lg border p-4">
        <div className="space-y-1">
          <Label htmlFor="isActive">Profession Status</Label>
          <p className="text-xs text-muted-foreground">
            Inactive professions will not be available for new staff assignments.
          </p>
        </div>

        <input
          id="isActive"
          type="checkbox"
          className="size-4 cursor-pointer accent-primary"
          {...register("isActive")}
          disabled={isSubmitting}
        />
      </div>

      <div className="flex justify-end gap-2 border-t pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Saving..."
            : initialData
              ? "Update Profession"
              : "Create Profession"}
        </Button>
      </div>
    </form>
  );
}

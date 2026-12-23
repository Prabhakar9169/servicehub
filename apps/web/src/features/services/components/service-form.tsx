
"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  serviceSchema,
  type ServiceFormInput,
  type ServiceFormValues,
} from "../schemas/service.schema";

import type { Service } from "../services.api";

interface ServiceFormProps {
  initialData?: Service;
  onSubmit: (data: ServiceFormValues) => void | Promise<void>;
  onCancel?: () => void;
  isSubmitting?: boolean;
}

export function ServiceForm({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting = false,
}: ServiceFormProps) {
  const isEdit = Boolean(initialData);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ServiceFormInput, unknown, ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: initialData?.name ?? "",
      description: initialData?.description ?? "",
      price: initialData?.price?.toString() ?? "",
      durationValue: initialData?.durationValue?.toString() ?? "",
      durationUnit: initialData?.durationUnit ?? "",
      isActive: initialData?.isActive ?? true,
    },
  });

  const description = watch("description") ?? "";

  useEffect(() => {
    reset({
      name: initialData?.name ?? "",
      description: initialData?.description ?? "",
      price: initialData?.price?.toString() ?? "",
      durationValue: initialData?.durationValue?.toString() ?? "",
      durationUnit: initialData?.durationUnit ?? "",
      isActive: initialData?.isActive ?? true,
    });
  }, [initialData, reset]);

  const fieldClass =
    "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20";

  const labelClass = "mb-2 block text-sm font-medium";

  const errorClass = "mt-1.5 text-xs text-destructive";

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5"
      noValidate
    >
      {/* Service Name */}
      <div>
        <label htmlFor="name" className={labelClass}>
          Service name <span className="text-destructive">*</span>
        </label>

        <input
          id="name"
          {...register("name")}
          placeholder="e.g. Haircut, Home Cleaning"
          className={fieldClass}
          aria-invalid={Boolean(errors.name)}
        />

        {errors.name && (
          <p className={errorClass}>{errors.name.message}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className={labelClass}>
          Description
          <span className="ml-1 font-normal text-muted-foreground">
            (Optional)
          </span>
        </label>

        <textarea
          id="description"
          {...register("description")}
          placeholder="Describe what this service includes..."
          rows={3}
          maxLength={500}
          className={`${fieldClass} resize-none`}
        />

        <div className="mt-1 flex items-center justify-between">
          {errors.description ? (
            <p className={errorClass}>{errors.description.message}</p>
          ) : (
            <span />
          )}

          <span className="text-xs text-muted-foreground">
            {description.length}/500
          </span>
        </div>
      </div>

      {/* Price */}
      <div>
        <label htmlFor="price" className={labelClass}>
          Price (₹) <span className="text-destructive">*</span>
        </label>

        <input
          id="price"
          type="number"
          min="0"
          step="0.01"
          {...register("price")}
          placeholder="Enter service price"
          className={fieldClass}
          aria-invalid={Boolean(errors.price)}
        />

        {errors.price && (
          <p className={errorClass}>{errors.price.message}</p>
        )}
      </div>

      {/* Duration */}
      <div>
        <label className={labelClass}>
          Duration
          <span className="ml-1 font-normal text-muted-foreground">
            (Optional)
          </span>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <input
              type="number"
              min="1"
              step="1"
              {...register("durationValue")}
              placeholder="e.g. 2"
              className={fieldClass}
              aria-label="Duration value"
              aria-invalid={Boolean(errors.durationValue)}
            />

            {errors.durationValue && (
              <p className={errorClass}>
                {errors.durationValue.message}
              </p>
            )}
          </div>

          <div>
            <select
              {...register("durationUnit")}
              className={fieldClass}
              aria-label="Duration unit"
              aria-invalid={Boolean(errors.durationUnit)}
            >
              <option value="">Select unit</option>
              <option value="MINUTES">Minutes</option>
              <option value="HOURS">Hours</option>
              <option value="DAYS">Days</option>
            </select>

            {errors.durationUnit && (
              <p className={errorClass}>
                {errors.durationUnit.message}
              </p>
            )}
          </div>
        </div>

        {!errors.durationValue && !errors.durationUnit && (
          <p className="mt-1.5 text-xs text-muted-foreground">
            Leave both fields empty if the service has no fixed duration.
          </p>
        )}
      </div>

      {/* Service Status */}
<div>
  <label htmlFor="isActive" className={labelClass}>
    Service Status
  </label>

  <select
    id="isActive"
    {...register("isActive", {
      setValueAs: (value) => value === "true",
    })}
    className={fieldClass}
  >
    <option value="true">Active</option>
    <option value="false">Inactive</option>
  </select>

  <p className="mt-1.5 text-xs text-muted-foreground">
    Inactive services will not be available for booking.
  </p>
</div>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-lg border px-5 py-2.5 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting
            ? "Saving..."
            : isEdit
              ? "Save changes"
              : "Create service"}
        </button>
      </div>
    </form>
  );
}

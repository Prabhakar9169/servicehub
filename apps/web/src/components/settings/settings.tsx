
"use client";

import { useEffect } from "react";
import type { ElementType } from "react";
import type { UseFormRegister } from "react-hook-form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import {
  Building2,
  MapPin,
  Phone,
  FileText,
  Save,
  Loader2,
  RotateCcw,
  RefreshCw,
  Mail,
  Globe,
  Hash,
} from "lucide-react";

import { useMyBusinesses } from "@/features/business/hooks/use-my-businesses";
import { useUpdateBusiness } from "@/features/business/hooks/use-my-businesses";

import {
  businessSettingsSchema,
  type BusinessSettingsFormValues,
} from "@/features/business/schema/business.schema";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

type FieldProps = {
  label: string;
  name: keyof BusinessSettingsFormValues;
  register: UseFormRegister<BusinessSettingsFormValues>;
  error?: string;
  placeholder?: string;
  type?: string;
  required?: boolean;
};

function FormField({
  label,
  name,
  register,
  error,
  placeholder,
  type = "text",
  required = false,
}: FieldProps) {
  return (
    <div className="min-w-0 space-y-2">
      <label
        htmlFor={name}
        className="text-sm font-medium text-slate-700"
      >
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      <Input
        id={name}
        type={type}
        placeholder={placeholder}
        {...register(name)}
        aria-invalid={Boolean(error)}
        className={`h-11 border-slate-200 text-sm placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-blue-200 ${
          error ? "border-red-400 focus-visible:ring-red-100" : ""
        }`}
      />

      {error && (
        <p className="text-xs font-medium text-red-500">{error}</p>
      )}
    </div>
  );
}

type SettingsSectionProps = {
  icon: ElementType;
  title: string;
  description: string;
  children: React.ReactNode;
};

function SettingsSection({
  icon: Icon,
  title,
  description,
  children,
}: SettingsSectionProps) {
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start gap-3 border-b border-slate-200 p-4 sm:p-5 lg:p-6">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-100">
          <Icon className="size-5 text-blue-600" />
        </div>

        <div className="min-w-0">
          <h2 className="text-base font-semibold text-slate-900 lg:text-lg">
            {title}
          </h2>

          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            {description}
          </p>
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-5 p-4 sm:grid-cols-2 sm:p-5 lg:gap-6 lg:p-6">
        {children}
      </div>
    </section>
  );
}

function getErrorMessage(error: unknown) {
  const err = error as {
    response?: {
      data?: {
        message?: string | string[];
      };
    };
    message?: string;
  };

  const message = err.response?.data?.message ?? err.message;

  return Array.isArray(message)
    ? message.join(", ")
    : message || "Something went wrong";
}

export default function BusinessSettings() {
  const businessesQuery = useMyBusinesses();
  const updateBusiness = useUpdateBusiness();

  console.log(businessesQuery.data, "data")

  const membership = businessesQuery.data?.find(
    (item) => item.role === "OWNER",
  );

  const business = membership?.business;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<BusinessSettingsFormValues>({
    resolver: zodResolver(businessSettingsSchema),
    defaultValues: {
      name: "",
      description: "",
      email: "",
      phone: "",
      website: "",
      gstNumber: "",
      country: "",
      state: "",
      city: "",
      postalCode: "",
    },
  });

  useEffect(() => {
    if (!business) return;

    reset({
      name: business.name ?? "",
      description: business.description ?? "",
      email: business.email ?? "",
      phone: business.phone ?? "",
      website: business.website ?? "",
      gstNumber: business.gstNumber ?? "",
      country: business.country ?? "",
      state: business.state ?? "",
      city: business.city ?? "",
      postalCode: business.postalCode ?? "",
    });
  }, [business, reset]);

  async function onSubmit(values: BusinessSettingsFormValues) {
    if (!business) return;

    try {
      await updateBusiness.mutateAsync({
        businessId: business.id,
        payload: {
          name: values.name.trim(),
          description: values.description?.trim() || undefined,
          email: values.email || undefined,
          phone: values.phone || undefined,
          website: values.website || undefined,
          gstNumber: values.gstNumber?.trim() || undefined,
          country: values.country?.trim() || undefined,
          state: values.state?.trim() || undefined,
          city: values.city?.trim() || undefined,
          postalCode: values.postalCode?.trim() || undefined,
        },
      });

      toast.success("Business details updated successfully");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  if (businessesQuery.isPending) {
    return (
      <div className="w-full min-w-0 space-y-6">
        <Skeleton className="h-24 w-full rounded-2xl bg-slate-100" />

        <div className="grid gap-5 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton
              key={index}
              className="h-64 w-full rounded-2xl bg-slate-100"
            />
          ))}
        </div>
      </div>
    );
  }

  if (businessesQuery.isError) {
    return (
      <div className="flex min-h-80 w-full flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 text-center shadow-sm">
        <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-red-50">
          <RefreshCw className="size-7 text-red-500" />
        </div>

        <h2 className="text-base font-semibold text-slate-900 lg:text-lg">
          Unable to load business details
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          {getErrorMessage(businessesQuery.error)}
        </p>

        <Button
          variant="outline"
          onClick={() => businessesQuery.refetch()}
          className="mt-5 h-11 border-slate-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
        >
          <RefreshCw className="mr-2 size-4" />
          Try again
        </Button>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="flex min-h-80 w-full flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 text-center shadow-sm">
        <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-blue-50">
          <Building2 className="size-8 text-blue-600" />
        </div>

        <h2 className="text-base font-semibold text-slate-900">
          No business found
        </h2>

        <p className="mt-1 max-w-sm text-sm text-slate-500">
          No owner business is associated with your account.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 space-y-6 pb-8 lg:space-y-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-blue-700 shadow-sm sm:text-sm">
            <Building2 className="size-3.5 sm:size-4" />
            Business Management
          </span>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
            Business Settings
          </h1>

          <p className="mt-1.5 text-sm text-slate-500 lg:text-base">
            Manage your business profile, contact information and registered address.
          </p>
        </div>

        <Badge
          variant="outline"
          className={
            business.status === "ACTIVE"
              ? "w-fit border-emerald-200 bg-emerald-50 px-3 py-1.5 text-emerald-700"
              : "w-fit border-slate-200 bg-slate-100 px-3 py-1.5 text-slate-600"
          }
        >
          <span
            className={`mr-2 size-2 rounded-full ${
              business.status === "ACTIVE"
                ? "bg-emerald-500"
                : "bg-slate-400"
            }`}
          />
          {business.status}
        </Badge>
      </div>

      {/* Business Overview */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:border-blue-200 sm:flex-row sm:items-center sm:p-6">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-blue-100">
          <Building2 className="size-7 text-blue-600" />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-bold text-slate-900 sm:text-xl">
            {business.name}
          </h2>

          <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <Hash className="size-3.5" />
              Business ID: {business.id}
            </span>

            <span className="inline-flex items-center gap-1.5">
              <Globe className="size-3.5" />
              {business.currency}
            </span>

            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5" />
              {business.timezone}
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 px-4 py-3 sm:text-right">
          <p className="text-xs font-medium text-slate-400">
            BUSINESS CREATED
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-700">
            {new Date(business.createdAt).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 lg:space-y-6">
        {/* Business Information */}
        <SettingsSection
          icon={Building2}
          title="Business Information"
          description="Basic information and identity of your business."
        >
          <FormField
            label="Business Name"
            name="name"
            register={register}
            error={errors.name?.message}
            placeholder="Enter business name"
            required
          />

          <div className="space-y-2 sm:col-span-2">
            <label
              htmlFor="description"
              className="text-sm font-medium text-slate-700"
            >
              Business Description
            </label>

            <Textarea
              id="description"
              rows={4}
              placeholder="Describe your business..."
              {...register("description")}
              aria-invalid={Boolean(errors.description)}
              className={`min-h-28 resize-y border-slate-200 text-sm placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-blue-200 ${
                errors.description ? "border-red-400" : ""
              }`}
            />

            {errors.description && (
              <p className="text-xs font-medium text-red-500">
                {errors.description.message}
              </p>
            )}
          </div>
        </SettingsSection>

        {/* Contact Information */}
        <SettingsSection
          icon={Phone}
          title="Contact Information"
          description="Contact details customers can use to reach your business."
        >
          <FormField
            label="Business Email"
            name="email"
            register={register}
            error={errors.email?.message}
            placeholder="business@example.com"
            type="email"
          />

          <FormField
            label="Phone Number"
            name="phone"
            register={register}
            error={errors.phone?.message}
            placeholder="Enter phone number"
            type="tel"
          />

          <div className="sm:col-span-2">
            <FormField
              label="Website"
              name="website"
              register={register}
              error={errors.website?.message}
              placeholder="https://example.com"
              type="url"
            />
          </div>
        </SettingsSection>

        {/* Business Address */}
        <SettingsSection
          icon={MapPin}
          title="Business Address"
          description="Your registered business location and postal details."
        >
          <FormField
            label="Country"
            name="country"
            register={register}
            error={errors.country?.message}
            placeholder="India"
          />

          <FormField
            label="State"
            name="state"
            register={register}
            error={errors.state?.message}
            placeholder="Enter state"
          />

          <FormField
            label="City"
            name="city"
            register={register}
            error={errors.city?.message}
            placeholder="Enter city"
          />

          <FormField
            label="Postal Code"
            name="postalCode"
            register={register}
            error={errors.postalCode?.message}
            placeholder="Enter postal code"
          />
        </SettingsSection>

        {/* Tax Information */}
        <SettingsSection
          icon={FileText}
          title="Tax Information"
          description="Manage your business tax registration information."
        >
          <div className="sm:col-span-2">
            <FormField
              label="GST Number"
              name="gstNumber"
              register={register}
              error={errors.gstNumber?.message}
              placeholder="Enter your GSTIN"
            />
          </div>
        </SettingsSection>

        {/* Form Actions */}
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <p className="text-xs text-slate-500 sm:text-sm">
            {isDirty
              ? "You have unsaved changes."
              : "Your business information is up to date."}
          </p>

          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={() => reset()}
              disabled={!isDirty || updateBusiness.isPending}
              className="h-11 border-slate-200 px-5 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
            >
              <RotateCcw className="mr-2 size-4" />
              Discard Changes
            </Button>

            <Button
              type="submit"
              disabled={!isDirty || updateBusiness.isPending}
              className="h-11 bg-blue-600 px-5 font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700"
            >
              {updateBusiness.isPending ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 size-4" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}


"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { toast } from "sonner";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  UserRound,
  Wrench,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import { useServices } from "@/features/services/hooks/services.hooks";
import { useStaff } from "@/features/staff/hooks/staff.hooks";
import { useCustomerLookup } from "@/features/customers/hooks/customers.hooks";

import { useCreateBooking } from "../hooks/bookings.hooks";
import {
  bookingSchema,
  type BookingFormValues,
} from "../schemas/booking.schema";
import type { CreateBookingPayload } from "../api/bookings.api";

interface BookingFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

interface CustomerLookupParams {
  phone?: string;
  email?: string;
}

export function BookingForm({
  onSuccess,
  onCancel,
}: BookingFormProps) {
  const form = useForm<
    z.input<typeof bookingSchema>,
    any,
    BookingFormValues
  >({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      serviceId: 0,
      staffId: 0,
      bookingDate: "",
      bookingTime: "",
      notes: "",
    },
  });

  // Services
  const { data: servicesData } = useServices();
  const services = servicesData ?? [];

  // Selected service
  const selectedServiceId = form.watch("serviceId");

  const selectedService = services.find(
    (service) => service.id === Number(selectedServiceId)
  );

  // Staff filtered by selected service
  const { data: staffResponse } = useStaff({
    page: 1,
    limit: 1000,
    isActive: true,
    ...(Number(selectedServiceId) > 0
      ? { serviceId: Number(selectedServiceId) }
      : {}),
  });

  const staffMembers = staffResponse?.data ?? [];

  // Booking mutation
  const createBooking = useCreateBooking();

  // Customer form values
  const customerPhone = form.watch("customerPhone");
  const customerEmail = form.watch("customerEmail");

  // Customer lookup state
  const [lookupParams, setLookupParams] =
    useState<CustomerLookupParams>({});

  const [customerWarning, setCustomerWarning] =
    useState("");

  const [existingCustomerId, setExistingCustomerId] =
    useState<number | null>(null);

  // Validate contact details
  const validPhone = /^[6-9]\d{9}$/.test(
    customerPhone?.trim() || ""
  );

  const normalizedEmail = customerEmail?.trim().toLowerCase() || "";

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    normalizedEmail
  );

  // Debounced customer lookup
  useEffect(() => {
    setExistingCustomerId(null);
    setCustomerWarning("");

    const timer = setTimeout(() => {
      const params: CustomerLookupParams = {
        ...(validPhone
          ? { phone: customerPhone.trim() }
          : {}),
        ...(validEmail
          ? { email: normalizedEmail }
          : {}),
      };

      setLookupParams(params);
    }, 500);

    return () => clearTimeout(timer);
  }, [
    customerPhone,
    customerEmail,
    validPhone,
    validEmail,
    normalizedEmail,
  ]);

  const lookupEnabled =
    Boolean(lookupParams.phone) || Boolean(lookupParams.email);

  const {
    data: customerLookup,
    isFetching: isCustomerLookupLoading,
    isError: isCustomerLookupError,
  } = useCustomerLookup(lookupParams, lookupEnabled);

  // Handle lookup result
  useEffect(() => {
    if (!lookupEnabled || isCustomerLookupLoading) {
      return;
    }

    if (isCustomerLookupError) {
      setExistingCustomerId(null);
      setCustomerWarning(
        "Unable to verify customer details. Please try again."
      );
      return;
    }

    if (!customerLookup) {
      return;
    }

    // Phone and email belong to different customers
    if (customerLookup.conflict) {
      setExistingCustomerId(null);
      setCustomerWarning(
        customerLookup.message ||
          "Phone number and email belong to different customers."
      );
      return;
    }

    // No existing customer
    if (!customerLookup.exists || !customerLookup.customer) {
      setExistingCustomerId(null);
      setCustomerWarning("");
      return;
    }

    const customer = customerLookup.customer;

    const enteredName = form
      .getValues("customerName")
      .trim();

    // Existing customer found
    setExistingCustomerId(customer.id);

    // Do not overwrite a manually entered different name
    if (
      enteredName &&
      enteredName.toLowerCase() !==
        customer.name.trim().toLowerCase()
    ) {
      setCustomerWarning(
        `This contact belongs to ${customer.name}. Please verify the customer name.`
      );
      return;
    }

    // Auto-fill customer information
    form.setValue("customerName", customer.name, {
      shouldValidate: true,
    });

    form.setValue("customerPhone", customer.phone, {
      shouldValidate: true,
    });

    if (customer.email) {
      form.setValue("customerEmail", customer.email, {
        shouldValidate: true,
      });
    }

    setCustomerWarning("");
  }, [
    customerLookup,
    isCustomerLookupLoading,
    isCustomerLookupError,
    lookupEnabled,
    form,
  ]);

  // Reset staff when service changes
  useEffect(() => {
    form.setValue("staffId", 0);
  }, [selectedServiceId, form]);

  // Submit booking
  async function onSubmit(values: BookingFormValues) {
    if (customerWarning) {
      toast.error(customerWarning);
      return;
    }

    if (isCustomerLookupLoading) {
      toast.error("Please wait while customer details are being checked.");
      return;
    }

    const localDate = new Date(
      `${values.bookingDate}T${values.bookingTime}`
    );

    if (Number.isNaN(localDate.getTime())) {
      toast.error("Please select a valid booking date and time.");
      return;
    }

    const payload: CreateBookingPayload = {
      customerName: values.customerName.trim(),
      customerPhone: values.customerPhone.trim(),
      serviceId: Number(values.serviceId),
      startsAt: localDate.toISOString(),

      ...(values.customerEmail?.trim()
        ? { customerEmail: values.customerEmail.trim() }
        : {}),

      ...(values.staffId
        ? { staffId: Number(values.staffId) }
        : {}),

      ...(values.notes?.trim()
        ? { notes: values.notes.trim() }
        : {}),
    };

    try {
      await createBooking.mutateAsync(payload);

      toast.success("Booking created successfully");
      onSuccess();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          "Failed to create booking"
      );
    }
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="space-y-6"
    >
      {/* Customer details */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 border-b pb-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <UserRound className="size-4" />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Customer details
            </h3>
            <p className="text-xs text-slate-500">
              Enter the customer information for this booking.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {/* Customer name */}
          <div className="space-y-2">
            <Label htmlFor="customerName">
              Customer name *
            </Label>

            <Input
              id="customerName"
              placeholder="Enter customer name"
              {...form.register("customerName")}
            />

            {form.formState.errors.customerName && (
              <p className="text-xs text-red-500">
                {form.formState.errors.customerName.message}
              </p>
            )}
          </div>

          {/* Phone */}
          <div className="space-y-2">
            <Label htmlFor="customerPhone">
              Phone number *
            </Label>

            <Input
              id="customerPhone"
              placeholder="9876543210"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={customerPhone}
              onChange={(event) => {
                const value = event.target.value
                  .replace(/\D/g, "")
                  .slice(0, 10);

                form.setValue("customerPhone", value, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
              }}
            />

            {form.formState.errors.customerPhone && (
              <p className="text-xs text-red-500">
                {form.formState.errors.customerPhone.message}
              </p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="customerEmail">
              Email address
            </Label>

            <Input
              id="customerEmail"
              type="email"
              placeholder="customer@example.com"
              {...form.register("customerEmail")}
            />

            {form.formState.errors.customerEmail && (
              <p className="text-xs text-red-500">
                {form.formState.errors.customerEmail.message}
              </p>
            )}
          </div>
        </div>

        {/* Customer lookup status */}
        {isCustomerLookupLoading && (
          <p className="text-xs text-muted-foreground">
            Checking existing customer...
          </p>
        )}

        {customerWarning && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{customerWarning}</span>
          </div>
        )}

        {existingCustomerId && !customerWarning && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
            <CheckCircle2 className="size-4 shrink-0" />
            <span>
              Existing customer found. Details filled automatically.
            </span>
          </div>
        )}
      </div>

      {/* Service and staff */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 border-b pb-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <Wrench className="size-4" />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Service & staff
            </h3>
            <p className="text-xs text-slate-500">
              Select the service and assigned staff member.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {/* Service */}
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="serviceId">
              Service *
            </Label>

            <select
              id="serviceId"
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              {...form.register("serviceId", {
                valueAsNumber: true,
              })}
            >
              <option value={0}>Select a service</option>

              {services.map((service) => (
                <option
                  key={service.id}
                  value={service.id}
                >
                  {service.name} — ₹
                  {Number(service.price).toLocaleString("en-IN")}
                </option>
              ))}
            </select>

            {form.formState.errors.serviceId && (
              <p className="text-xs text-red-500">
                {form.formState.errors.serviceId.message}
              </p>
            )}
          </div>

          {/* Staff */}
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="staffId">
              Assign staff member
            </Label>

            <select
              id="staffId"
              disabled={
                !selectedServiceId ||
                Number(selectedServiceId) <= 0
              }
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
              {...form.register("staffId", {
                valueAsNumber: true,
              })}
            >
              <option value={0}>
                {!selectedServiceId ||
                Number(selectedServiceId) <= 0
                  ? "Select a service first"
                  : "No staff assigned"}
              </option>

              {staffMembers.map((member) => (
                <option
                  key={member.id}
                  value={member.id}
                >
                  {member.name}
                </option>
              ))}
            </select>

            {!selectedServiceId && (
              <p className="text-xs text-slate-500">
                Select a service to see its assigned staff members.
              </p>
            )}
          </div>
        </div>

        {/* Selected service information */}
        {selectedService && (
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
            <div>
              <p className="text-xs text-slate-500">
                Service price
              </p>

              <p className="mt-1 text-lg font-semibold text-slate-900">
                ₹
                {Number(selectedService.price).toLocaleString("en-IN")}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">
                Duration
              </p>

              <p className="mt-1 text-lg font-semibold text-slate-900">
                {selectedService.durationValue}{" "}
                {selectedService.durationUnit?.toLowerCase()}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Schedule */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 border-b pb-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <CalendarDays className="size-4" />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Schedule booking
            </h3>
            <p className="text-xs text-slate-500">
              Choose the appointment date and start time.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {/* Booking date */}
          <div className="space-y-2">
            <Label htmlFor="bookingDate">
              Booking date *
            </Label>

            <Input
              id="bookingDate"
              type="date"
              min={new Date().toLocaleDateString("en-CA")}
              {...form.register("bookingDate")}
            />

            {form.formState.errors.bookingDate && (
              <p className="text-xs text-red-500">
                {form.formState.errors.bookingDate.message}
              </p>
            )}
          </div>

          {/* Booking time */}
          <div className="space-y-2">
            <Label htmlFor="bookingTime">
              Start time *
            </Label>

            <Input
              id="bookingTime"
              type="time"
              {...form.register("bookingTime")}
            />

            {form.formState.errors.bookingTime && (
              <p className="text-xs text-red-500">
                {form.formState.errors.bookingTime.message}
              </p>
            )}
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-2">
          <Label htmlFor="notes">
            Additional notes
          </Label>

          <Textarea
            id="notes"
            placeholder="Any special instructions..."
            rows={3}
            {...form.register("notes")}
          />

          {form.formState.errors.notes && (
            <p className="text-xs text-red-500">
              {form.formState.errors.notes.message}
            </p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={createBooking.isPending}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          disabled={
            createBooking.isPending ||
            isCustomerLookupLoading ||
            Boolean(customerWarning)
          }
          className="bg-blue-600 hover:bg-blue-700"
        >
          {createBooking.isPending
            ? "Creating..."
            : "Create booking"}
        </Button>
      </div>
    </form>
  );
}

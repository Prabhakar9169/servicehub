
"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, UserRound } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import {
  customerSchema,
  type CustomerFormInput,
} from "../schems/customer.schema";

import {
  useCreateCustomer,
  useUpdateCustomer,
} from "../hooks/customers.hooks";

import type { Customer } from "../api/customers.api";

interface CustomerFormProps {
  customer?: Customer | null;
  onSuccess: () => void;
}

export function CustomerForm({
  customer,
  onSuccess,
}: CustomerFormProps) {
  const isEditing = Boolean(customer);

  const createMutation = useCreateCustomer();
  const updateMutation = useUpdateCustomer();

  const isSubmitting =
    createMutation.isPending || updateMutation.isPending;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CustomerFormInput>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      notes: "",
    },
  });

  useEffect(() => {
    reset({
      name: customer?.name ?? "",
      phone: customer?.phone ?? "",
      email: customer?.email ?? "",
      notes: customer?.notes ?? "",
    });
  }, [customer, reset]);

  const onSubmit = async (values: CustomerFormInput) => {
    const payload = {
      name: values.name,
      phone: values.phone,
      email: values.email || undefined,
      notes: values.notes || undefined,
    };

    try {
      if (customer) {
        await updateMutation.mutateAsync({
          id: customer.id,
          data: payload,
        });

        toast.success("Customer updated successfully");
      } else {
        await createMutation.mutateAsync(payload);

        toast.success("Customer created successfully");
      }

      onSuccess();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          "Something went wrong",
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5"
    >
      <div className="flex items-center gap-3 rounded-xl bg-blue-50 p-4 dark:bg-blue-950/30">
        <div className="flex size-11 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900">
          <UserRound className="size-5" />
        </div>

        <div>
          <p className="font-semibold text-slate-900 dark:text-white">
            {isEditing ? "Update customer" : "New customer"}
          </p>
          <p className="text-sm text-slate-500">
            Add customer contact information
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="customer-name">Customer name *</Label>
        <Input
          id="customer-name"
          placeholder="Enter customer name"
          {...register("name")}
        />
        {errors.name && (
          <p className="text-sm text-destructive">
            {errors.name.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="customer-phone">Phone number *</Label>
        <Input
          id="customer-phone"
          placeholder="+919876543210"
          {...register("phone")}
        />
        {errors.phone && (
          <p className="text-sm text-destructive">
            {errors.phone.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="customer-email">Email address</Label>
        <Input
          id="customer-email"
          type="email"
          placeholder="customer@example.com"
          {...register("email")}
        />
        {errors.email && (
          <p className="text-sm text-destructive">
            {errors.email.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="customer-notes">Notes</Label>
        <Textarea
          id="customer-notes"
          placeholder="Additional customer information..."
          rows={3}
          {...register("notes")}
        />
        {errors.notes && (
          <p className="text-sm text-destructive">
            {errors.notes.message}
          </p>
        )}
      </div>

      <div className="flex justify-end gap-2 border-t pt-4">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="min-w-36 bg-blue-600 hover:bg-blue-700"
        >
          {isSubmitting && (
            <Loader2 className="mr-2 size-4 animate-spin" />
          )}
          {isEditing ? "Save Changes" : "Create Customer"}
        </Button>
      </div>
    </form>
  );
}

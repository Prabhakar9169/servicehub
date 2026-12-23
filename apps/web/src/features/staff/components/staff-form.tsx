
"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import {
  staffSchema,
  type StaffFormInput,
  type StaffFormValues,
} from "../schemas/staff.schema";

import {
  useCreateStaff,
  useUpdateStaff,
  useAssignStaffServices,
} from "../hooks/staff.hooks";

import type { Staff } from "../api/staff.api";
import { useProfessions } from "@/features/professions/hooks/professions.hooks";
import { useServices } from "@/features/services/hooks/services.hooks";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface StaffFormProps {
  staff?: Staff | null;
  onSuccess: () => void;
}

export function StaffForm({ staff, onSuccess }: StaffFormProps) {
  const isEditing = Boolean(staff);

  const createStaff = useCreateStaff();
const updateStaff = useUpdateStaff();
const assignStaffServices = useAssignStaffServices();

  const { data: professionsData } = useProfessions({
    status: "ACTIVE",
  });

  const { data: servicesData } = useServices();

  const professions = professionsData ?? [];
const services = servicesData ?? [];

  const form = useForm<StaffFormInput, unknown, StaffFormValues>({
    resolver: zodResolver(staffSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      professionId: null,
      serviceIds: [],
      isActive: true,
    },
  });

  useEffect(() => {
    if (staff) {
      form.reset({
        name: staff.name,
        email: staff.email ?? "",
        phone: staff.phone ?? "",
        professionId: staff.professionId,
        serviceIds: staff.staffServices.map(
          (item) => item.serviceId,
        ),
        isActive: staff.isActive,
      });
    } else {
      form.reset({
        name: "",
        email: "",
        phone: "",
        professionId: null,
        serviceIds: [],
        isActive: true,
      });
    }
  }, [staff, form]);

  const selectedServices = form.watch("serviceIds") ?? [];

 async function onSubmit(values: StaffFormValues) {
  try {
    const payload = {
      name: values.name,
      email: values.email || undefined,
      phone: values.phone || undefined,
      professionId: values.professionId ?? undefined,
      isActive: values.isActive,
    };

    if (staff) {
      // First update staff details
      await updateStaff.mutateAsync({
        id: staff.id,
        data: payload,
      });

      // Then update assigned services
      await assignStaffServices.mutateAsync({
        id: staff.id,
        serviceIds: values.serviceIds,
      });

      toast.success("Staff updated successfully");
    } else {
      // Create staff first
      const createdStaff = await createStaff.mutateAsync(payload);

      // Then assign services using newly created staff ID
      if (values.serviceIds.length > 0) {
        await assignStaffServices.mutateAsync({
          id: createdStaff.id,
          serviceIds: values.serviceIds,
        });
      }

      toast.success("Staff created successfully");
    }

    onSuccess();
  } catch (error: any) {
    toast.error(
      error?.response?.data?.message ||
        "Failed to save staff",
    );
  }
}

  const isPending = createStaff.isPending || updateStaff.isPending;

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="space-y-5"
    >
      <div className="space-y-2">
        <Label htmlFor="name">Full Name *</Label>
        <Input
          id="name"
          placeholder="Enter staff name"
          {...form.register("name")}
        />
        {form.formState.errors.name && (
          <p className="text-sm text-destructive">
            {form.formState.errors.name.message}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="staff@example.com"
            {...form.register("email")}
          />
          {form.formState.errors.email && (
            <p className="text-sm text-destructive">
              {form.formState.errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            placeholder="Enter phone number"
            {...form.register("phone")}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Profession</Label>

        <Select
          value={
            form.watch("professionId")?.toString() ?? "none"
          }
          onValueChange={(value) =>
            form.setValue(
              "professionId",
              value === "none" ? null : Number(value),
              { shouldValidate: true },
            )
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Select profession" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="none">No profession</SelectItem>

            {professions.map((profession) => (
              <SelectItem
                key={profession.id}
                value={profession.id.toString()}
              >
                {profession.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        <div>
          <Label>Assign Services</Label>
          <p className="text-xs text-muted-foreground mt-1">
            Select services this staff member can perform.
          </p>
        </div>

        <div className="max-h-48 space-y-3 overflow-y-auto rounded-lg border p-3">
          {services.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No active services available.
            </p>
          ) : (
            services.map((service) => {
              const checked = selectedServices.includes(service.id);

              return (
                <label
                  key={service.id}
                  className="flex cursor-pointer items-center gap-3"
                >
                  <Checkbox
                    checked={checked}
                    onCheckedChange={(value: boolean | "indeterminate") => {
                      const next = value
                        ? [...selectedServices, service.id]
                        : selectedServices.filter(
                            (id) => id !== service.id,
                          );

                      form.setValue("serviceIds", next, {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                    }}
                  />

                  <span className="text-sm">{service.name}</span>
                </label>
              );
            })
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-lg border p-3">
        <Checkbox
          checked={form.watch("isActive")}
          onCheckedChange={(value) =>
            form.setValue("isActive", value === true)
          }
        />

        <div>
          <Label>Active Staff</Label>
          <p className="text-xs text-muted-foreground">
            Inactive staff cannot be assigned to new bookings.
          </p>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button
          type="submit"
          disabled={isPending}
        >
          {isPending && (
            <Loader2 className="mr-2 size-4 animate-spin" />
          )}
          {staff ? "Save Changes" : "Create Staff"}
        </Button>
      </div>
    </form>
  );
}

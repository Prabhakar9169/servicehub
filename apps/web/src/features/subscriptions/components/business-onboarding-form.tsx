"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { Building2, CheckCircle2, Globe2, MapPin } from "lucide-react";

import {
  businessOnboardingSchema,
  type BusinessOnboardingFormValues,
} from "../schemas/business-onboarding.schema";

import { useRouter } from "next/navigation";
import { useActivateTrial } from "../hooks/use-activate-trial";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface BusinessOnboardingFormProps {
  planId: number;
}

export function BusinessOnboardingForm({
  planId,
}: BusinessOnboardingFormProps) {
 
  const [submitError, setSubmitError] = useState<string | null>(null);
  const router = useRouter();
  const activateTrial = useActivateTrial();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BusinessOnboardingFormValues>({
    resolver: zodResolver(businessOnboardingSchema),
    defaultValues: {
      name: "",
      gstNumber: "",
      country: "India",
      state: "",
      city: "",
      postalCode: "",
      description: "",
    },
  });

  function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;

    if (typeof message === "string") return message;
    if (Array.isArray(message)) return message.join(", ");
  }

  return "Something went wrong. Please try again.";
}

  async function onSubmit(values: BusinessOnboardingFormValues) {
    try {
      await activateTrial.mutateAsync({
        ...values,
        gstNumber: values.gstNumber?.trim() || undefined,
        planId,
      });

      router.replace("/owner");
    }catch (error) {
  console.error("Business activation failed:", error);
  setSubmitError(getErrorMessage(error));
}
  }

  return (
    <main className="min-h-screen bg-muted/30 px-4 py-10 sm:px-6 lg:py-14">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
            <Building2 className="size-6" />
          </div>

          <p className="text-sm font-semibold tracking-wide text-primary">
            SERVICEHUB
          </p>

          <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            Set up your business
          </h1>

          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground sm:text-base">
            Tell us a little about your business. We will use these details to
            configure your workspace.
          </p>
        </div>

        <div className="mb-6 flex items-center gap-3 rounded-xl border bg-background p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <CheckCircle2 className="size-5" />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold">Subscription plan selected</p>
            <p className="text-xs text-muted-foreground">
              Your selected plan will be linked to this business.
            </p>
          </div>

          <div className="ml-auto text-xs font-medium text-muted-foreground">
            Plan #{planId}
          </div>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-6 rounded-2xl border bg-background p-5 shadow-sm sm:p-8"
        >
          <section className="space-y-5">
            <div>
              <div className="flex items-center gap-2">
                <Building2 className="size-4 text-primary" />
                <h2 className="font-semibold">Business information</h2>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                Enter your business name and registration details.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Business name *</Label>
              <Input
                id="name"
                placeholder="e.g. Acme Services"
                aria-invalid={!!errors.name}
                {...register("name")}
              />
              {errors.name && (
                <p className="text-xs text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="gstNumber">
                GST number{" "}
                <span className="text-muted-foreground">(Optional)</span>
              </Label>
              <Input
                id="gstNumber"
                placeholder="e.g. 22AAAAA0000A1Z5"
                className="uppercase"
                aria-invalid={!!errors.gstNumber}
                {...register("gstNumber")}
              />
              {errors.gstNumber && (
                <p className="text-xs text-destructive">
                  {errors.gstNumber.message}
                </p>
              )}
            </div>
          </section>

          <div className="border-t" />

          <section className="space-y-5">
            <div>
              <div className="flex items-center gap-2">
                <MapPin className="size-4 text-primary" />
                <h2 className="font-semibold">Business location</h2>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                Where is your business located?
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="country">Country *</Label>
              <div className="relative">
                <Globe2 className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="country"
                  className="pl-9"
                  placeholder="Country"
                  aria-invalid={!!errors.country}
                  {...register("country")}
                />
              </div>
              {errors.country && (
                <p className="text-xs text-destructive">
                  {errors.country.message}
                </p>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="state">State *</Label>
                <Input
                  id="state"
                  placeholder="e.g. Uttar Pradesh"
                  aria-invalid={!!errors.state}
                  {...register("state")}
                />
                {errors.state && (
                  <p className="text-xs text-destructive">
                    {errors.state.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Input
                  id="city"
                  placeholder="e.g. Lucknow"
                  aria-invalid={!!errors.city}
                  {...register("city")}
                />
                {errors.city && (
                  <p className="text-xs text-destructive">
                    {errors.city.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="postalCode">PIN code *</Label>
              <Input
                id="postalCode"
                placeholder="Enter PIN code"
                inputMode="numeric"
                aria-invalid={!!errors.postalCode}
                {...register("postalCode")}
              />
              {errors.postalCode && (
                <p className="text-xs text-destructive">
                  {errors.postalCode.message}
                </p>
              )}
            </div>
          </section>

          <div className="border-t" />

          <section className="space-y-2">
            <Label htmlFor="description">
              Business description{" "}
              <span className="text-muted-foreground">(Optional)</span>
            </Label>
            <Textarea
              id="description"
              placeholder="Briefly describe what your business does..."
              rows={4}
              aria-invalid={!!errors.description}
              {...register("description")}
            />
            <div className="flex items-center justify-between gap-3">
              {errors.description ? (
                <p className="text-xs text-destructive">
                  {errors.description.message}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Maximum 500 characters.
                </p>
              )}
            </div>
          </section>

          <div className="border-t pt-5">
            {submitError && (
              <div
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
              >
                {submitError
                  ? submitError
                  : "Unable to activate your trial. Please try again."}
              </div>
            )}
            <Button
              type="submit"
              className="h-11 w-full"
              disabled={activateTrial.isPending}
            >
              {activateTrial.isPending
                ? "Activating your trial..."
                : "Continue to checkout"}
            </Button>

            <p className="mt-3 text-center text-xs text-muted-foreground">
              Your business information will be securely associated with your
              ServiceHub account.
            </p>
          </div>
        </form>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} ServiceHub. All rights reserved.
        </p>
      </div>
    </main>
  );
}

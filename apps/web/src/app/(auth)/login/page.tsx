
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { AxiosError } from "axios";
import {
  ArrowRight,
  CalendarCheck,
  ShieldCheck,
  Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { useAuthContext } from "@/features/auth/context/auth-context";
import type { LoginPayload } from "@/features/auth/types/auth.types";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuthContext();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLoginSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError(null);
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);

    const payload: LoginPayload = {
      email: String(formData.get("email")).trim(),
      password: String(formData.get("password")),
    };

    try {
      const user = await login(payload);

      // Platform Admin
      if (user.platformRole === "ADMIN") {
        router.replace("/admin");
        return;
      }

      // Find Owner membership
      const ownerMembership = user.businesses?.find(
        (membership) => membership.role === "OWNER",
      );

      if (ownerMembership) {
        const subscription = ownerMembership.subscription;

        // No subscription
        if (!subscription) {
          router.replace("/user");
          return;
        }

        const isActive =
          subscription.status === "ACTIVE" ||
          subscription.status === "TRIALING";

        const isNotExpired =
          new Date(subscription.currentPeriodEnd).getTime() >
          Date.now();

        // Active subscription or trial
        if (isActive && isNotExpired) {
          router.replace("/owner");
        } else {
          // Expired subscription
          router.replace("/renew-subscription");
        }

        return;
      }

      // User without Owner membership
      router.replace("/user");
    } catch (err) {
      console.error("LOGIN ERROR:", err);

      const axiosError = err as AxiosError<{
        message?: string | string[];
      }>;

      const message = axiosError.response?.data?.message;

      setError(
        Array.isArray(message)
          ? message[0]
          : message || "Unable to sign in. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 py-12">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:grid-cols-2">
        {/* Left Side */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-linear-to-br from-blue-50 via-indigo-50 to-white p-10 lg:flex">
          <div className="pointer-events-none absolute -right-20 top-24 h-72 w-72 rounded-full bg-blue-200/40 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-indigo-200/40 blur-3xl" />

          <Link href="/" className="relative flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
              <CalendarCheck className="h-6 w-6" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-slate-900">
              ServiceHub
            </span>
          </Link>

          <div className="relative my-12">
            <span className="inline-flex rounded-full border border-blue-200 bg-white/80 px-4 py-2 text-sm font-medium text-blue-700 shadow-sm">
              Business Management Platform
            </span>

            <h1 className="mt-8 text-4xl font-bold leading-tight tracking-tight text-slate-900">
              Manage your business.
              <span className="mt-2 block text-blue-600">
                Grow without limits.
              </span>
            </h1>

            <p className="mt-6 max-w-sm text-base leading-7 text-slate-600">
              Manage bookings, services, staff and customers from one
              powerful platform designed for growing businesses.
            </p>

            <div className="mt-10 space-y-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100">
                  <ShieldCheck className="h-5 w-5 text-blue-600" />
                </div>
                <span className="text-sm font-medium text-slate-700">
                  Secure business management
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100">
                  <CalendarCheck className="h-5 w-5 text-indigo-600" />
                </div>
                <span className="text-sm font-medium text-slate-700">
                  Simplified booking management
                </span>
              </div>
            </div>
          </div>

          <p className="relative text-sm text-slate-500">
            © {new Date().getFullYear()} ServiceHub. All rights reserved.
          </p>
        </div>

        {/* Right Side */}
        <div className="flex items-center justify-center p-6 sm:p-10 lg:p-12">
          <div className="w-full max-w-md">
            <Link
              href="/"
              className="mb-10 flex items-center gap-2 text-xl font-bold text-slate-900 lg:hidden"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
                <CalendarCheck className="h-5 w-5" />
              </span>
              ServiceHub
            </Link>

            <div>
              <p className="text-sm font-semibold text-blue-600">
                WELCOME BACK
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                Sign in to your account
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Enter your credentials to access your business dashboard.
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} className="mt-8 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="h-12"
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>

                  <Link
                    href="/forgot-password"
                    className="text-sm font-medium text-blue-600 hover:text-blue-700"
                  >
                    Forgot password?
                  </Link>
                </div>

                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="h-12"
                  disabled={isSubmitting}
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                >
                  {error}
                </div>
              )}

              <div className="flex items-center gap-2">
                <input
                  id="remember"
                  name="remember"
                  type="checkbox"
                  className="h-4 w-4 rounded border-slate-300 accent-blue-600"
                  disabled={isSubmitting}
                />
                <Label
                  htmlFor="remember"
                  className="cursor-pointer text-sm font-normal text-slate-600"
                >
                  Remember me
                </Label>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-12 w-full text-base"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-8 text-center text-sm text-slate-500">
              Do not have an account?{" "}
              <Link
                href="/signup"
                className="font-semibold text-blue-600 hover:text-blue-700"
              >
                Create account
              </Link>
            </div>

            <p className="mt-10 text-center text-xs leading-5 text-slate-400">
              By continuing, you agree to our Terms of Service and Privacy
              Policy.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  ArrowRight,
  CalendarCheck,
  ShieldCheck,
  Zap,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSignup } from "@/features/auth/hooks/use-signup";
import axios from "axios";

export default function SignupPage() {
  const router = useRouter();
  const signupMutation = useSignup();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");

  async function handleSignupSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const formData = new FormData(event.currentTarget);

    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");
    const phone = String(formData.get("phone") ?? "").trim();

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      const response = await signupMutation.mutateAsync({
        name,
        email,
        password,
        ...(phone ? { phone } : {}),
      });

      const params = new URLSearchParams({
        userId: response.userId,
        email: response.email,
      });

      router.push(`/verify-email?${params.toString()}`);
  } catch (err) {
  console.error("Signup Error:", err);
  setError(getApiErrorMessage(err));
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
              Start Your Business Journey
            </span>

            <h1 className="mt-8 text-4xl font-bold leading-tight tracking-tight text-slate-900">
              Everything your business needs.
              <span className="mt-2 block text-blue-600">
                All in one place.
              </span>
            </h1>

            <p className="mt-6 max-w-sm text-base leading-7 text-slate-600">
              Simplify your daily operations, manage your team and deliver
              better customer experiences with ServiceHub.
            </p>

            <div className="mt-10 space-y-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100">
                  <ShieldCheck className="h-5 w-5 text-blue-600" />
                </div>
                <span className="text-sm font-medium text-slate-700">
                  Your business data stays organized
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100">
                  <Zap className="h-5 w-5 text-indigo-600" />
                </div>
                <span className="text-sm font-medium text-slate-700">
                  Get started with a 14-day free trial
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
              className="mb-8 flex items-center gap-2 text-xl font-bold text-slate-900 lg:hidden"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
                <CalendarCheck className="h-5 w-5" />
              </span>
              ServiceHub
            </Link>

            <div>
              <p className="text-sm font-semibold text-blue-600">GET STARTED</p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                Create your account
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Create your account and start managing your business with
                ServiceHub.
              </p>
            </div>

            <form onSubmit={handleSignupSubmit} className="mt-8 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Enter your full name"
                  autoComplete="name"
                  minLength={2}
                  maxLength={100}
                  required
                  disabled={signupMutation.isPending}
                  className="h-12"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  disabled={signupMutation.isPending}
                  className="h-12"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">
                  Mobile number{" "}
                  <span className="font-normal text-slate-400">(Optional)</span>
                </Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="+919876543210"
                  autoComplete="tel"
                  disabled={signupMutation.isPending}
                  className="h-12"
                />
                <p className="text-xs text-slate-500">
                  Include your country code if you provide a number.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>

                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={72}
                    required
                    disabled={signupMutation.isPending}
                    className="h-12 pr-12"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    disabled={signupMutation.isPending}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-900"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>

                <p className="text-xs text-slate-500">
                  Use at least 8 characters.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm password</Label>

                <div className="relative">
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={72}
                    required
                    disabled={signupMutation.isPending}
                    className="h-12 pr-12"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    disabled={signupMutation.isPending}
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-900"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <input
                  id="terms"
                  name="terms"
                  type="checkbox"
                  required
                  disabled={signupMutation.isPending}
                  className="mt-1 h-4 w-4 rounded border-slate-300 accent-blue-600"
                />
                <Label
                  htmlFor="terms"
                  className="cursor-pointer text-sm font-normal leading-5 text-slate-600"
                >
                  I agree to the{" "}
                  <Link
                    href="/terms"
                    className="font-medium text-blue-600 hover:underline"
                  >
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/privacy"
                    className="font-medium text-blue-600 hover:underline"
                  >
                    Privacy Policy
                  </Link>
                  .
                </Label>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600"
                >
                  {error}
                </p>
              )}

              <Button
                type="submit"
                disabled={signupMutation.isPending}
                className="h-12 w-full text-base"
              >
                {signupMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-8 text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-blue-600 hover:text-blue-700"
              >
                Sign in
              </Link>
            </div>

            <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
              <p className="text-sm font-semibold text-blue-900">
                Start with 14 days free
              </p>
              <p className="mt-1 text-xs leading-5 text-blue-700">
                Explore ServiceHub before choosing a subscription plan.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

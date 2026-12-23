
"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { useState } from "react";
import {
  ArrowRight,
  CalendarCheck,
  Eye,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ResetPasswordPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  function handleResetPasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // TODO: Read reset token from URL search params.
    // TODO: Validate password and confirm password.
    // TODO: Integrate reset password API.
    // TODO: Redirect to login after successful reset.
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
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100">
              <ShieldCheck className="h-8 w-8 text-blue-600" />
            </div>

            <h1 className="mt-8 text-4xl font-bold leading-tight tracking-tight text-slate-900">
              Secure your account.
              <span className="mt-2 block text-blue-600">
                Start fresh.
              </span>
            </h1>

            <p className="mt-6 max-w-sm text-base leading-7 text-slate-600">
              Choose a strong password to protect your business,
              customers and important account information.
            </p>

            <div className="mt-10 rounded-2xl border border-blue-100 bg-white/80 p-5 shadow-sm">
              <p className="text-sm font-semibold text-slate-900">
                Create a strong password
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Use at least 8 characters and avoid reusing an old password.
              </p>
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

            <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50">
              <LockKeyhole className="h-7 w-7 text-blue-600" />
            </div>

            <div>
              <p className="text-sm font-semibold text-blue-600">
                ACCOUNT SECURITY
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                Set a new password
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Create a new password for your ServiceHub account.
                Make sure it is strong and easy for you to remember.
              </p>
            </div>

            <form onSubmit={handleResetPasswordSubmit} className="mt-8 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="password">New password</Label>

                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter new password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    className="h-12 pr-12"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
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
                <Label htmlFor="confirmPassword">Confirm new password</Label>

                <div className="relative">
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Re-enter new password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    className="h-12 pr-12"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword((current) => !current)
                    }
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              <Button type="submit" className="h-12 w-full text-base">
                Reset password
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </form>

            <div className="mt-8 text-center text-sm text-slate-500">
              Remember your password?{" "}
              <Link
                href="/login"
                className="font-semibold text-blue-600 hover:text-blue-700"
              >
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

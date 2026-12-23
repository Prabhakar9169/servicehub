
"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { ArrowLeft, ArrowRight, CalendarCheck, Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ForgotPasswordPage() {
  function handleForgotPasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // TODO: Integrate forgot password API.
    // TODO: Send password reset email.
    // TODO: Show success/error response from API.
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
              <Mail className="h-8 w-8 text-blue-600" />
            </div>

            <h1 className="mt-8 text-4xl font-bold leading-tight tracking-tight text-slate-900">
              A fresh start
              <span className="mt-2 block text-blue-600">
                begins here.
              </span>
            </h1>

            <p className="mt-6 max-w-sm text-base leading-7 text-slate-600">
              Forgot your password? No worries. We will help you get
              back into your ServiceHub account securely.
            </p>

            <div className="mt-10 rounded-2xl border border-blue-100 bg-white/80 p-5 shadow-sm">
              <p className="text-sm font-semibold text-slate-900">
                Your account security matters
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Password reset links will be sent to your registered
                email address.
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
              <Mail className="h-7 w-7 text-blue-600" />
            </div>

            <div>
              <p className="text-sm font-semibold text-blue-600">
                ACCOUNT RECOVERY
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                Forgot your password?
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Enter the email address associated with your account.
                We will send you instructions to reset your password.
              </p>
            </div>

            <form onSubmit={handleForgotPasswordSubmit} className="mt-8 space-y-5">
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
                />
              </div>

              <Button type="submit" className="h-12 w-full text-base">
                Send reset instructions
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </form>

            <div className="mt-8">
              <Link
                href="/login"
                className="flex items-center justify-center gap-2 text-sm font-semibold text-slate-600 transition-colors hover:text-blue-600"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to sign in
              </Link>
            </div>

            <div className="mt-8 border-t border-slate-100 pt-6 text-center">
              <p className="text-sm text-slate-500">
                Do not have an account?{" "}
                <Link
                  href="/signup"
                  className="font-semibold text-blue-600 hover:text-blue-700"
                >
                  Create account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}


"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Check,
  Clock3,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { usePlans } from "../hooks/use-plans";

export function UserWelcomePage() {
  const {
    data: plans,
    isLoading,
    isError,
    refetch,
  } = usePlans();

  // Abhi sirf API ka first plan available rahega.
  const plan = plans?.[0];

  const formatPrice = (price: string, currency: string) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(Number(price));

  return (
    <main className="relative flex min-h-svh flex-col overflow-hidden bg-[#f8faff] px-4 py-8 text-slate-900 sm:px-8 lg:py-10">
      {/* Background */}
      <div className="pointer-events-none absolute -left-40 -top-40 size-[450px] rounded-full bg-blue-200/30 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 size-[450px] rounded-full bg-indigo-200/30 blur-[100px]" />

      <section className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center">
        {/* Brand */}
        <div className="mb-12 flex items-center justify-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
            <CalendarCheck className="size-6" />
          </div>

          <span className="text-2xl font-bold tracking-tight text-slate-900">
            ServiceHub
          </span>
        </div>

        {/* Heading */}
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-xs font-semibold text-blue-700 shadow-sm sm:text-sm">
            <Sparkles className="size-4" />
            SIMPLE. POWERFUL. BUSINESS-READY.
          </div>

          <h1 className="text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            One plan.
            <span className="block text-blue-600">
              Everything starts here.
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
            Get started with ServiceHub and bring your business operations
            together in one place.
          </p>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="flex min-h-72 items-center justify-center">
            <div className="flex items-center gap-3 text-sm font-medium text-slate-500">
              <div className="size-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
              Loading your plan...
            </div>
          </div>
        )}

        {/* Error */}
        {isError && (
          <div className="mx-auto w-full max-w-md rounded-3xl border border-red-100 bg-white p-8 text-center shadow-sm">
            <p className="text-lg font-bold text-slate-900">
              Unable to load plan
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Something went wrong while loading the subscription details.
            </p>

            <Button
              variant="outline"
              className="mt-5"
              onClick={() => refetch()}
            >
              Try again
            </Button>
          </div>
        )}

        {/* No plan */}
        {!isLoading && !isError && !plan && (
          <div className="mx-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <CalendarCheck className="mx-auto size-10 text-slate-400" />

            <p className="mt-4 font-semibold text-slate-900">
              No plan available
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Subscription plans are currently unavailable. Please try again later.
            </p>

            <Button
              variant="outline"
              className="mt-5"
              onClick={() => refetch()}
            >
              Refresh
            </Button>
          </div>
        )}

        {/* Single Plan */}
        {!isLoading && !isError && plan && (
          <div className="mx-auto w-full max-w-5xl">
            <div className="grid overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-xl shadow-slate-200/60 lg:grid-cols-[1.1fr_0.9fr]">

              {/* Left: Plan Details */}
              <div className="relative flex flex-col p-7 sm:p-10 lg:p-12">
                <div className="absolute right-0 top-0 size-48 rounded-full bg-blue-50 blur-3xl" />

                <div className="relative">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                      <Zap className="size-3.5" />
                      YOUR STARTING PLAN
                    </span>

                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                      <Check className="size-3.5" />
                      Available
                    </span>
                  </div>

                  <div className="mt-9">
                    <p className="text-sm font-semibold text-slate-500">
                      Introducing
                    </p>

                    <h2 className="mt-2 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                      {plan.name}
                    </h2>

                    <p className="mt-3 max-w-md text-sm leading-7 text-slate-500 sm:text-base">
                      {plan.description ||
                        "A simple starting point to manage and grow your business with ServiceHub."}
                    </p>
                  </div>

                  {/* Price */}
                  <div className="mt-9 rounded-2xl bg-slate-50 p-5 sm:p-6">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Subscription price
                    </p>

                    <div className="mt-3 flex flex-wrap items-baseline gap-2">
                      <span className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                        {formatPrice(plan.price, plan.currency)}
                      </span>

                      <span className="text-sm font-medium text-slate-500">
                        / month
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-slate-500">
                      Billed monthly
                    </p>
                  </div>

                  {/* Trial */}
                  {plan.trialDays > 0 && (
                    <div className="mt-5 flex items-start gap-4 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
                      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm">
                        <Clock3 className="size-5" />
                      </div>

                      <div>
                        <p className="font-bold text-emerald-800">
                          {plan.trialDays} days free trial
                        </p>

                        <p className="mt-1 text-sm leading-6 text-emerald-700/80">
                          Get started and explore ServiceHub before your first payment.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Continue */}
                <div className="relative mt-9">
                  <Link
                    href={`/business-setup?planId=${plan.id}`}
                    className="group flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-600/25 sm:text-base"
                  >
                    Continue with {plan.name}
                    <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
                  </Link>

                  <p className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-400">
                    <ShieldCheck className="size-4" />
                    Secure subscription setup
                  </p>
                </div>
              </div>

              {/* Right: Visual Panel */}
              <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-7 text-white sm:p-10 lg:p-12">
                <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full border-[40px] border-white/5" />
                <div className="pointer-events-none absolute -bottom-32 -left-24 size-96 rounded-full border-[55px] border-white/5" />

                <div className="relative">
                  <div className="flex size-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-lg backdrop-blur-sm">
                    <Sparkles className="size-7" />
                  </div>

                  <p className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-blue-100">
                    A smarter way to work
                  </p>

                  <h3 className="mt-3 max-w-sm text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                    Your business journey starts with one simple choice.
                  </h3>

                  <p className="mt-4 max-w-sm text-sm leading-7 text-blue-100">
                    Choose your starting plan, set up your business profile
                    and get ready to manage your operations with ServiceHub.
                  </p>
                </div>

                {/* Steps */}
                <div className="relative mt-12 space-y-5">
                  <div className="flex items-center gap-4">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-700">
                      <Check className="size-5" />
                    </div>

                    <div>
                      <p className="text-sm font-bold">Choose your plan</p>
                      <p className="mt-0.5 text-xs text-blue-100">
                        Your starting subscription
                      </p>
                    </div>
                  </div>

                  <div className="ml-5 h-5 border-l border-dashed border-blue-200/50" />

                  <div className="flex items-center gap-4">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/30 bg-white/10">
                      <CalendarCheck className="size-5" />
                    </div>

                    <div>
                      <p className="text-sm font-bold">Set up your business</p>
                      <p className="mt-0.5 text-xs text-blue-100">
                        Add your business details
                      </p>
                    </div>
                  </div>

                  <div className="ml-5 h-5 border-l border-dashed border-blue-200/50" />

                  <div className="flex items-center gap-4">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/30 bg-white/10">
                      <Zap className="size-5" />
                    </div>

                    <div>
                      <p className="text-sm font-bold">Get started</p>
                      <p className="mt-0.5 text-xs text-blue-100">
                        Start using ServiceHub
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-7 text-center text-xs text-slate-400 sm:text-sm">
              © {new Date().getFullYear()} ServiceHub. All rights reserved.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}

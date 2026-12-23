
"use client";

import {
  Users,
  UserRound,
  CalendarCheck,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { useBusinessDashboard } from "@/features/business/hooks/use-business-dashboard";

export default function OwnerDashboardPage() {
  const {
    data: business,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useBusinessDashboard();

  console.log("business", business);  

  if (isLoading) {
    return (
      <main className="space-y-6">
        <div className="space-y-2">
          <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-200" />
          <div className="h-4 w-72 animate-pulse rounded-lg bg-slate-200" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      </main>
    );
  }

  if (isError || !business) {
    return (
      <main className="flex min-h-100 flex-col items-center justify-center gap-3 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-red-50">
          <AlertCircle className="size-7 text-red-500" />
        </div>

        <h2 className="text-lg font-semibold text-slate-900">
          Unable to load dashboard
        </h2>

        <p className="max-w-md text-sm text-slate-500">
          Something went wrong while fetching your business information.
          Please try again.
        </p>

        <button
          onClick={() => refetch()}
          className="inline-flex h-11 items-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
        >
          <RefreshCw className="size-4" />
          Try again
        </button>
      </main>
    );
  }

  const stats = [
    {
      title: "Total Customers",
      value: business?.totalCustomers || 0,
      description: "Customers registered in your business",
      icon: Users,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    {
      title: "Total Staff",
      value: business?.totalStaff || 0,
      description: "Team members in your business",
      icon: UserRound,
      iconBg: "bg-indigo-100",
      iconColor: "text-indigo-600",
    },
    {
      title: "Total Bookings",
      value: business?.totalBookings || 0,
      description: "Total bookings created",
      icon: CalendarCheck,
      iconBg: "bg-emerald-100",
      iconColor: "text-emerald-600",
    },
    {
      title: "Total Services",
      value: business?.totalServices || 0,
      description: "Services offered by your business",
      icon: AlertCircle,
      iconBg: "bg-rose-100",
      iconColor: "text-rose-600",
    },
    {
      title: "Total Professions",
      value: business?.totalProfessions || 0,
      description: "Professions available in your business",
      icon: AlertCircle,
      iconBg: "bg-violet-100",
      iconColor: "text-violet-600",
    }
  ];

  return (
    <main className="space-y-6 pb-8 lg:space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600 sm:text-sm">
            Welcome back
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
            Dashboard Overview
          </h1>

          <p className="mt-1.5 text-sm text-slate-500 lg:text-base">
            Here is what&apos;s happening with your business.
          </p>
        </div>

        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex h-11 w-fit items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50"
        >
          <RefreshCw
            className={`size-4 ${isFetching ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>

      {/* Business Welcome */}
      <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-blue-600 via-blue-600 to-indigo-600 p-6 text-white shadow-xl shadow-blue-600/20 sm:p-8 lg:p-10">
        <div className="relative z-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium backdrop-blur sm:text-sm">
            Welcome to ServiceHub
          </div>

          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
            {business.name}
          </h2>

          
          <p className="mt-3 max-w-xl text-sm leading-6 text-blue-50 sm:text-base lg:text-lg lg:leading-7">
            "Manage your customers, staff and bookings from one place."
          </p>
        </div>

        <div className="pointer-events-none absolute -right-12 -top-20 size-64 rounded-full border-40 border-white/10" />
        <div className="pointer-events-none absolute -bottom-28 right-20 size-64 rounded-full border-35 border-white/10" />
      </section>

      {/* Business Statistics */}
      <section>
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-900">
            Business Overview
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            A quick overview of your business activities.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 lg:gap-6">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg lg:p-6"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500 lg:text-base">
                    {stat.title}
                  </p>

                  <div
                    className={`flex size-11 items-center justify-center rounded-xl ${stat.iconBg}`}
                  >
                    <Icon className={`size-5 lg:size-6 ${stat.iconColor}`} />
                  </div>
                </div>

                <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900 lg:text-4xl">
                  {stat?.value.toLocaleString("en-IN")}
                </p>

                <p className="mt-1.5 text-xs text-slate-500 sm:text-sm">
                  {stat.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}

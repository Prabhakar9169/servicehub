
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  CreditCard,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Wallet,
  Zap,
} from "lucide-react";

import { Card } from "@/components/ui/card";

const features = [
  {
    icon: CalendarCheck,
    title: "Smart Booking Management",
    description:
      "Manage appointments, avoid scheduling conflicts and keep every booking organized.",
  },
  {
    icon: Users,
    title: "Team Management",
    description:
      "Manage your staff, assign roles and keep your entire team connected.",
  },
  {
    icon: Wallet,
    title: "Revenue Tracking",
    description:
      "Understand your business performance with clear revenue and booking insights.",
  },
  {
    icon: Clock3,
    title: "Availability Management",
    description:
      "Set working hours, manage schedules and control service availability.",
  },
  {
    icon: CreditCard,
    title: "Simple Billing",
    description:
      "Keep subscriptions and payments organized from one central place.",
  },
  {
    icon: ShieldCheck,
    title: "Role-based Access",
    description:
      "Give owners, managers and staff the right access to their responsibilities.",
  },
];

const steps = [
  {
    number: "01",
    title: "Create your account",
    description: "Sign up and set up your business in just a few steps.",
  },
  {
    number: "02",
    title: "Choose your plan",
    description: "Select a plan that matches your business requirements.",
  },
  {
    number: "03",
    title: "Manage and grow",
    description: "Organize your team, services, bookings and customers.",
  },
];

const stats = [
  { label: "Total Bookings", value: "248", icon: CalendarCheck },
  { label: "Customers", value: "186", icon: Users },
  { label: "Revenue", value: "₹84,500", icon: Wallet },
  { label: "Team Members", value: "12", icon: Users },
];

function DashboardPreview() {
  const activities = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Bookings", icon: CalendarCheck },
    { name: "Customers", icon: Users },
    { name: "Payments", icon: CreditCard },
  ];

  return (
    <div className="relative mx-auto w-full max-w-2xl">
      <div className="absolute -inset-6 rounded-[2.5rem] bg-indigo-300/30 blur-3xl" />

      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-indigo-950/10">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <CalendarDays className="size-4" />
            </div>
            <span className="font-bold text-slate-900">ServiceHub</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-emerald-500" />
            <span className="text-xs font-medium text-slate-500">
              Live overview
            </span>
          </div>
        </div>

        <div className="grid grid-cols-[110px_1fr] sm:grid-cols-[155px_1fr]">
          <aside className="border-r border-slate-100 bg-slate-50/80 p-3 sm:p-4">
            <p className="mb-4 text-[9px] font-semibold uppercase tracking-widest text-slate-400">
              Workspace
            </p>

            {activities.map((item, index) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.name}
                  className={`mb-2 flex items-center gap-2 rounded-lg px-2 py-2 text-[10px] font-medium sm:text-xs ${
                    index === 0
                      ? "bg-indigo-600 text-white"
                      : "text-slate-500"
                  }`}
                >
                  <Icon className="size-3.5" />
                  {item.name}
                </div>
              );
            })}
          </aside>

          <div className="min-w-0 p-3 sm:p-5">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-slate-400 sm:text-xs">
                  Welcome back
                </p>
                <h3 className="text-sm font-bold text-slate-900 sm:text-lg">
                  Business Overview
                </h3>
              </div>

              <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                <CalendarDays className="size-4" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-slate-100 p-3"
                  >
                    <Icon className="mb-2 size-4 text-indigo-600" />
                    <p className="text-[9px] text-slate-400 sm:text-[11px]">
                      {stat.label}
                    </p>
                    <p className="mt-1 text-base font-bold text-slate-900 sm:text-xl">
                      {stat.value}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 rounded-xl border border-slate-100 p-3 sm:p-4">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-800">
                  Weekly activity
                </p>
                <span className="text-[9px] text-slate-400">This week</span>
              </div>

              <div className="flex h-24 items-end justify-between gap-2">
                {[42, 68, 50, 85, 62, 95, 72].map((height, index) => (
                  <div
                    key={index}
                    className="flex flex-1 flex-col items-center gap-1"
                  >
                    <div
                      className="w-full rounded-t-md bg-indigo-500"
                      style={{
                        height: `${height}%`,
                        opacity: 0.45 + index * 0.07,
                      }}
                    />
                    <span className="text-[8px] text-slate-400">
                      {["M", "T", "W", "T", "F", "S", "S"][index]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-6 -left-5 hidden items-center gap-3 rounded-xl border border-slate-100 bg-white p-4 shadow-xl sm:flex">
        <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
          <CheckCircle2 className="size-5" />
        </div>
        <div>
          <p className="text-xs font-bold text-slate-900">
            Booking confirmed
          </p>
          <p className="text-[10px] text-slate-400">
            Your schedule is up to date
          </p>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden bg-linear-to-b from-indigo-50/80 via-white to-white">
        <div className="pointer-events-none absolute -right-40 -top-40 size-125 rounded-full bg-indigo-200/30 blur-3xl" />
        <div className="pointer-events-none absolute -left-40 top-80 size-87.5 rounded-full bg-violet-200/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-4 py-2 text-xs font-semibold text-indigo-700 shadow-sm">
              <Sparkles className="size-4" />
              The smarter way to manage your business
            </div>

            <h1 className="max-w-xl text-5xl font-bold leading-[1.08] tracking-tight text-slate-950 sm:text-6xl lg:text-7xl">
              Run your business.
              <span className="mt-2 block bg-linear-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                Not the chaos.
              </span>
            </h1>

            <p className="mt-7 max-w-lg text-base leading-8 text-slate-600 sm:text-lg">
              Manage bookings, teams, customers and payments — all from one
              beautifully simple platform built for service businesses.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/signup"
                className="inline-flex h-12 items-center justify-center rounded-xl bg-indigo-600 px-7 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Start your free trial
                <ArrowRight className="ml-2 size-4" />
              </Link>

              <Link
                href="/pricing"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-slate-300 bg-white px-7 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Explore plans
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-slate-500">
              <span className="flex items-center gap-2">
                <Check className="size-4 text-emerald-600" />
                14-day free trial
              </span>
              <span className="flex items-center gap-2">
                <Check className="size-4 text-emerald-600" />
                No setup hassle
              </span>
              <span className="flex items-center gap-2">
                <Check className="size-4 text-emerald-600" />
                Easy to get started
              </span>
            </div>
          </div>

          <DashboardPreview />
        </div>
      </section>

      <section className="border-y border-slate-100 bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-12 gap-y-5 px-5 text-sm font-semibold text-slate-400 lg:px-8">
          <span>Built for service businesses</span>
          <span className="flex items-center gap-2">
            <CalendarCheck className="size-4" /> Smart scheduling
          </span>
          <span className="flex items-center gap-2">
            <Users className="size-4" /> Team collaboration
          </span>
          <span className="flex items-center gap-2">
            <Zap className="size-4" /> Simple workflows
          </span>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
            Everything in one place
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl">
            One platform. Complete control.
          </h2>
          <p className="mt-5 leading-7 text-slate-500">
            Spend less time managing operations and more time growing the
            business you love.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <Card
                key={feature.title}
                className="group rounded-2xl border-slate-200 p-7 shadow-none transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-950/5"
              >
                <div className="mb-6 flex size-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
                  <Icon className="size-6" />
                </div>

                <h3 className="text-lg font-bold text-slate-900">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  {feature.description}
                </p>

                <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-indigo-600">
                  Learn more <ArrowUpRight className="size-4" />
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="bg-slate-950 py-24 text-white">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid items-center gap-14 lg:grid-cols-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-400">
                Simple from day one
              </span>

              <h2 className="mt-4 text-3xl font-bold leading-tight sm:text-5xl">
                Get started in three simple steps.
              </h2>

              <p className="mt-5 max-w-lg leading-7 text-slate-400">
                No complicated setup. Get your workspace ready and start
                managing your business with confidence.
              </p>

              <Link
                href="/signup"
                className="mt-8 inline-flex h-12 items-center justify-center rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Create your workspace
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </div>

            <div className="space-y-4">
              {steps.map((step) => (
                <div
                  key={step.number}
                  className="flex gap-5 rounded-2xl border border-slate-800 bg-slate-900/70 p-6"
                >
                  <span className="text-2xl font-bold text-indigo-400">
                    {step.number}
                  </span>

                  <div>
                    <h3 className="font-semibold">{step.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-400">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-indigo-600 to-violet-700 px-7 py-16 text-center text-white sm:px-14">
          <div className="pointer-events-none absolute -right-20 -top-32 size-80 rounded-full border-45 border-white/10" />

          <div className="relative mx-auto max-w-2xl">
            <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-white/15">
              <Star className="size-6" />
            </div>

            <h2 className="mt-6 text-3xl font-bold sm:text-5xl">
              Ready to make business simpler?
            </h2>

            <p className="mt-5 leading-7 text-indigo-100">
              Bring your bookings, team and business operations together with
              ServiceHub.
            </p>

            <Link
              href="/signup"
              className="mt-8 inline-flex h-12 items-center justify-center rounded-xl bg-white px-8 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
            >
              Get started for free
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

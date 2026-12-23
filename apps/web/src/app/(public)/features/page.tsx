
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  ChartNoAxesCombined,
  Clock3,
  CreditCard,
  ShieldCheck,
  Users,
} from "lucide-react";

import { Card } from "@/components/ui/card";

const features = [
  {
    icon: CalendarCheck,
    title: "Booking Management",
    description:
      "View, organize and manage all appointments from one convenient calendar.",
  },
  {
    icon: Users,
    title: "Staff Management",
    description:
      "Manage team members, roles and individual work schedules.",
  },
  {
    icon: Clock3,
    title: "Working Hours",
    description:
      "Configure availability and working hours for your business.",
  },
  {
    icon: CreditCard,
    title: "Subscription Management",
    description:
      "Manage your business plan, billing cycle and payment history.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Business Analytics",
    description:
      "Understand bookings, customers and revenue with useful insights.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Role Access",
    description:
      "Give each team member access according to their responsibilities.",
  },
];

export default function FeaturesPage() {
  return (
    <div>
      <section className="bg-linear-to-b from-indigo-50 to-white px-5 py-24 text-center">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
          ServiceHub features
        </span>

        <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-bold tracking-tight text-slate-950 sm:text-6xl">
          Everything your business needs to work smarter.
        </h1>

        <p className="mx-auto mt-6 max-w-2xl leading-8 text-slate-600">
          From daily appointments to team management, keep your entire business
          organized in one place.
        </p>

        <Link
          href="/signup"
          className="mt-8 inline-flex h-12 items-center justify-center rounded-xl bg-indigo-600 px-7 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          Start your free trial
          <ArrowRight className="ml-2 size-4" />
        </Link>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <Card
                key={feature.title}
                className="rounded-2xl border-slate-200 p-7 shadow-none transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg"
              >
                <div className="mb-5 flex size-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Icon className="size-6" />
                </div>

                <h2 className="text-lg font-bold text-slate-900">
                  {feature.title}
                </h2>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  {feature.description}
                </p>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}

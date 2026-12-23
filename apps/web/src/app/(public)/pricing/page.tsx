
import Link from "next/link";
import { ArrowRight, Check, Sparkles } from "lucide-react";

import { Card } from "@/components/ui/card";

const plans = [
  {
    name: "Starter",
    price: "499",
    description: "For individuals and small businesses getting started.",
    features: [
      "Business dashboard",
      "Service management",
      "Booking management",
      "Basic customer management",
      "Essential business reports",
    ],
    popular: false,
  },
  {
    name: "Pro",
    price: "999",
    description: "For growing businesses managing an active team.",
    features: [
      "Everything in Starter",
      "Staff management",
      "Manager and staff roles",
      "Advanced booking management",
      "Business analytics",
      "Priority support",
    ],
    popular: true,
  },
  {
    name: "Premium",
    price: "1999",
    description: "For established businesses that need more control.",
    features: [
      "Everything in Pro",
      "Advanced reports",
      "Extended team management",
      "Advanced business insights",
      "Priority assistance",
      "Premium features",
    ],
    popular: false,
  },
];

export default function PricingPage() {
  return (
    <div className="bg-slate-50">
      <section className="px-5 pb-12 pt-20 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-4 py-2 text-xs font-semibold text-indigo-700">
          <Sparkles className="size-4" />
          Simple and transparent pricing
        </span>

        <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold tracking-tight text-slate-950 sm:text-6xl">
          The right plan for your business.
        </h1>

        <p className="mx-auto mt-5 max-w-xl leading-7 text-slate-500">
          Start with a 14-day free trial. Choose a plan that matches your
          business requirements and grow at your own pace.
        </p>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-5 pb-24 pt-8 lg:grid-cols-3 lg:px-8">
        {plans.map((plan) => (
          <Card
            key={plan.name}
            className={`relative flex flex-col rounded-3xl p-7 shadow-sm ${
              plan.popular
                ? "border-2 border-indigo-600 shadow-xl shadow-indigo-100"
                : "border-slate-200"
            }`}
          >
            {plan.popular && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white">
                Most popular
              </span>
            )}

            <div>
              <h2 className="text-xl font-bold text-slate-950">
                {plan.name}
              </h2>

              <p className="mt-3 min-h-12 text-sm leading-6 text-slate-500">
                {plan.description}
              </p>
            </div>

            <div className="my-7">
              <div className="flex items-end gap-1">
                <span className="text-5xl font-bold tracking-tight text-slate-950">
                  ₹{plan.price}
                </span>
                <span className="pb-2 text-sm text-slate-500">/ month</span>
              </div>

              <p className="mt-2 text-xs text-slate-400">
                14-day free trial
              </p>
            </div>

            <Link
              href={`/signup?plan=${plan.name.toLowerCase()}`}
              className={`inline-flex h-12 w-full items-center justify-center rounded-xl text-sm font-semibold text-white transition ${
                plan.popular
                  ? "bg-indigo-600 hover:bg-indigo-700"
                  : "bg-slate-950 hover:bg-slate-800"
              }`}
            >
              Get started
              <ArrowRight className="ml-2 size-4" />
            </Link>

            <div className="my-7 h-px bg-slate-100" />

            <p className="mb-5 text-sm font-semibold text-slate-800">
              What's included
            </p>

            <ul className="flex-1 space-y-4">
              {plan.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-3 text-sm text-slate-600"
                >
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <Check className="size-3.5" />
                  </span>

                  {feature}
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </section>

      <section className="border-t border-slate-200 bg-white px-5 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-950">
          Not sure which plan to choose?
        </h2>

        <p className="mt-3 text-sm text-slate-500">
          Start your free trial and explore ServiceHub.
        </p>

        <Link
          href="/signup"
          className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          Create your account
          <ArrowRight className="ml-2 size-4" />
        </Link>
      </section>
    </div>
  );
}

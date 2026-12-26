
"use client";

import { useQuery } from "@tanstack/react-query";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  Crown,
  Building2,
  Hash,
  RefreshCw,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import { api } from "@/lib/api/axios";

interface RenewalDetails {
  business: {
    id: number;
    name: string;
  };
  plan: {
    id: number;
    name: string;
    description: string | null;
    price: number | string;
    currency: string;
    billingInterval: string;
  };
  subscription: {
    id: string;
    status: string;
    currentPeriodEnd: string | null;
    trialEndsAt: string | null;
  };
}

function formatDate(date: string | null) {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatPrice(price: number | string, currency: string) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currency || "INR",
    maximumFractionDigits: 0,
  }).format(Number(price));
}

function getStatusStyle(status: string) {
  switch (status.toUpperCase()) {
    case "ACTIVE":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";

    case "TRIALING":
      return "bg-blue-50 text-blue-700 border-blue-200";

    case "EXPIRED":
      return "bg-red-50 text-red-700 border-red-200";

    case "CANCELLED":
      return "bg-orange-50 text-orange-700 border-orange-200";

    default:
      return "bg-gray-100 text-gray-700 border-gray-200";
  }
}

function DetailCard({
  icon: Icon,
  label,
  value,
  description,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  description?: string;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-600">
        <Icon size={19} />
      </div>

      <p className="text-sm text-gray-500">{label}</p>

      <p className="mt-1 wrap-break-word text-base font-semibold text-gray-900">
        {value}
      </p>

      {description && (
        <p className="mt-1 text-xs text-gray-500">{description}</p>
      )}
    </div>
  );
}

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mb-5">
      <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
      <p className="mt-1 text-sm text-gray-500">{description}</p>
    </div>
  );
}

export default function SubscriptionDetails() {
  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["payments", "renewal-details"],
    queryFn: async () => {
      const response = await api.get<RenewalDetails>(
        "/payments/renewal/details"
      );

      return response.data;
    },
    retry: 1,
  });

  if (isLoading) {
    return (
      <div className="flex min-h-100 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-gray-800" />
          <p className="mt-4 text-sm text-gray-500">
            Loading subscription details...
          </p>
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex min-h-100 items-center justify-center">
        <div className="max-w-sm text-center">
          <AlertCircle className="mx-auto text-red-500" size={36} />

          <h2 className="mt-4 text-lg font-semibold text-gray-900">
            Unable to load subscription
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Something went wrong while fetching your subscription details.
            Please try again.
          </p>

          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-gray-800 disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={isFetching ? "animate-spin" : ""}
            />
            Try again
          </button>
        </div>
      </div>
    );
  }

  const { business, plan, subscription } = data;

  const status = subscription.status.replaceAll("_", " ");

  return (
    <div className="space-y-8 pb-8">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span>Dashboard</span>
          <span>/</span>
          <span className="text-gray-900">Subscription</span>
        </div>

        <div className="mt-4">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Subscription Details
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            View your current plan and subscription information.
          </p>
        </div>
      </div>

      {/* Current Plan */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="flex flex-col justify-between gap-5 bg-linear-to-br from-gray-950 to-gray-800 p-6 text-white sm:flex-row sm:items-center sm:p-8">
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <Crown size={17} />
              Current Subscription
            </div>

            <h2 className="mt-3 text-3xl font-bold">
              {plan.name}
            </h2>

            <p className="mt-2 max-w-lg text-sm text-gray-300">
              {plan.description || "Your active subscription plan."}
            </p>
          </div>

          <div className="sm:text-right">
            <p className="text-sm text-gray-300">Plan Price</p>

            <p className="mt-1 text-3xl font-bold">
              {formatPrice(plan.price, plan.currency)}
            </p>

            <p className="mt-1 text-sm text-gray-300">
              per {plan.billingInterval.toLowerCase()}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 sm:px-8">
          <div>
            <p className="text-xs text-gray-500">Subscription Status</p>

            <span
              className={`mt-2 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(subscription.status)}`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {status}
            </span>
          </div>

          <div className="text-right">
            <p className="text-xs text-gray-500">Subscription ID</p>
            <p className="mt-1 break-all text-sm font-medium text-gray-800">
              {subscription.id}
            </p>
          </div>
        </div>
      </div>

      {/* Subscription Overview */}
      <section>
        <SectionHeading
          title="Subscription Overview"
          description="Important information about your current subscription."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <DetailCard
            icon={CreditCard}
            label="Current Plan"
            value={plan.name}
            description="Your subscribed plan"
          />

          <DetailCard
            icon={ShieldCheck}
            label="Subscription Status"
            value={status}
            description="Current subscription state"
          />

          <DetailCard
            icon={CreditCard}
            label="Billing Amount"
            value={formatPrice(plan.price, plan.currency)}
            description={`Billed ${plan.billingInterval.toLowerCase()}`}
          />

          <DetailCard
            icon={CalendarDays}
            label="Trial End Date"
            value={formatDate(subscription.trialEndsAt)}
            description="End date of your trial period"
          />

          <DetailCard
            icon={Clock3}
            label="Subscription End Date"
            value={formatDate(subscription.currentPeriodEnd)}
            description="Current subscription period end"
          />

          <DetailCard
            icon={Hash}
            label="Subscription ID"
            value={subscription.id}
            description="Your unique subscription reference"
          />
        </div>
      </section>

      {/* Business Information */}
      <section>
        <SectionHeading
          title="Business Information"
          description="Business associated with this subscription."
        />

        <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Building2 size={22} />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Business Name
              </p>

              <h3 className="mt-1 wrap-break-words text-lg font-semibold text-gray-900">
                {business.name}
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Business ID: {business.id}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Subscription Dates */}
      <section>
        <SectionHeading
          title="Important Dates"
          description="Keep track of your subscription timeline."
        />

        <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
          <div className="relative space-y-6">
            <div className="absolute bottom-5 left-2.25 top-5 w-px bg-gray-200" />

            <div className="relative flex gap-4">
              <div className="z-10 mt-1 h-4.75 w-4.75 rounded-full border-4 border-blue-100 bg-blue-600" />

              <div>
                <p className="text-sm font-semibold text-gray-900">
                  Trial End Date
                </p>
                <p className="mt-1 text-sm text-gray-600">
                  {formatDate(subscription.trialEndsAt)}
                </p>
              </div>
            </div>

            <div className="relative flex gap-4">
              <div className="z-10 mt-1 h-4.75 w-4.75 rounded-full border-4 border-emerald-100 bg-emerald-600" />

              <div>
                <p className="text-sm font-semibold text-gray-900">
                  Current Period End
                </p>
                <p className="mt-1 text-sm text-gray-600">
                  {formatDate(subscription.currentPeriodEnd)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Note */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
        <CheckCircle2
          size={19}
          className="mt-0.5 shrink-0 text-blue-600"
        />

        <p className="text-sm leading-6 text-blue-900">
          This page displays the details of your current subscription.
          For accurate subscription information, the details are fetched
          directly from your account.
        </p>
      </div>
    </div>
  );
}

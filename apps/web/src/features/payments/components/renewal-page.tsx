
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  CreditCard,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api/axios";

import {
  useCreateRenewalOrder,
  useVerifyPayment,
  usePaymentStatus,
} from "../hooks/payment.hooks";

declare global {
  interface Window {
    Razorpay: new (
      options: Record<string, unknown>,
    ) => {
      open: () => void;
      on: (
        event: string,
        callback: (response: any) => void,
      ) => void;
    };
  }
}

interface RenewalDetails {
  business: {
    id: number;
    name: string;
  };

  plan: {
    id: number;
    name: string;
    description: string | null;
    price: string;
    currency: string;
    billingInterval: "MONTHLY" | "YEARLY";
  };

  subscription: {
    id: string;
    status: string;
    currentPeriodEnd: string | null;
    trialEndsAt: string | null;
  };
}

export function RenewalPage() {
  const router = useRouter();

  const [orderId, setOrderId] = useState("");
  const [checkingPayment, setCheckingPayment] = useState(false);
  const [error, setError] = useState("");
  const [isRazorpayLoaded, setIsRazorpayLoaded] = useState(false);

  const createOrder = useCreateRenewalOrder();
  const verifyPayment = useVerifyPayment();

  // Load renewal details
  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["payments", "renewal-details"],

    queryFn: async () => {
      const response = await api.get<RenewalDetails>(
        "/payments/renewal/details",
      );

      return response.data;
    },

    retry: 1,
  });

  // Load payment status after Razorpay checkout response
  const {
    data: statusData,
    isError: statusError,
  } = usePaymentStatus(orderId, checkingPayment);

  // Load Razorpay Checkout script
  useEffect(() => {
    if (window.Razorpay) {
      setIsRazorpayLoaded(true);
      return;
    }

    const script = document.createElement("script");

    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;

    script.onload = () => {
      setIsRazorpayLoaded(true);
    };

    script.onerror = () => {
      setError(
        "Unable to load payment gateway. Please refresh and try again.",
      );
    };

    document.body.appendChild(script);

    return () => {
      script.remove();
    };
  }, []);

  // Only backend-confirmed SUCCESS navigates to success page
  useEffect(() => {
    const paymentStatus = statusData?.payment.status;

    if (paymentStatus === "SUCCESS") {
      router.replace("/payment-success");
      return;
    }

    if (paymentStatus === "FAILED") {
      router.replace("/renew-subscription?payment=failed");
    }
  }, [statusData, router]);

  // Show failure message when user returns to renewal page
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    if (params.get("payment") === "failed") {
      setError(
        "Your previous payment could not be completed. Please try again.",
      );
    }
  }, []);

  // Payment status API error should not be treated as payment failure
  useEffect(() => {
    if (statusError) {
      setError(
        "We could not check the payment status. Please wait and try again. Do not make another payment immediately.",
      );
    }
  }, [statusError]);

  const plan = data?.plan;

  const formattedPrice = plan
    ? new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: plan.currency,
        maximumFractionDigits: 0,
      }).format(Number(plan.price))
    : "";

  const expiryDate =
    data?.subscription.currentPeriodEnd ??
    data?.subscription.trialEndsAt;

  const formattedExpiry = expiryDate
    ? new Date(expiryDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  async function handleRenewal() {
    setError("");

    try {
      if (!window.Razorpay || !isRazorpayLoaded) {
        throw new Error(
          "Payment gateway is loading. Please try again.",
        );
      }

      const order = await createOrder.mutateAsync();

      const checkout = new window.Razorpay({
        key: order.razorpay.keyId,
        amount: order.payment.amount,
        currency: order.payment.currency,
        name: "ServiceHub",
        description: `${order.plan.name} subscription renewal`,
        order_id: order.razorpay.orderId,

        prefill: {},

        theme: {
          color: "#2563EB",
        },

        handler: async (response: any) => {
          // Start polling immediately.
          // Do not wait for verification API to finish.
          setOrderId(response.razorpay_order_id);
          setCheckingPayment(true);
          setError("");

          try {
            await verifyPayment.mutateAsync({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
          } catch {
            // Verification API failure does not mean
            // that the actual payment has failed.
            setError(
              "Payment verification is pending. We are waiting for final confirmation. Please do not pay again.",
            );
          }
        },

        modal: {
          ondismiss: () => {
            // Closing checkout does not mean payment failed.
          },
        },
      });

      // Razorpay payment failure event
      checkout.on("payment.failed", (response: any) => {
        setCheckingPayment(false);
        setOrderId("");

        router.replace("/renew-subscription?payment=failed");
      });

      checkout.open();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ??
          err?.message ??
          "Unable to start payment. Please try again.",
      );
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="size-7 animate-spin text-blue-600" />
      </div>
    );
  }

  if (isError || !data || !plan) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-md text-center">
          <h2 className="text-xl font-semibold">
            Subscription details unavailable
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            We could not load your subscription details.
            Please try again.
          </p>

          <button
            onClick={() => refetch()}
            className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">

        {/* Header */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Sparkles className="size-5" />
            </div>

            <span className="text-xl font-bold tracking-tight text-slate-900">
              ServiceHub
            </span>
          </div>

          <button
            onClick={() => router.push("/login")}
            className="text-sm font-medium text-slate-500 hover:text-slate-900"
          >
            Sign out
          </button>
        </header>

        {/* Intro */}
        <section className="mx-auto mt-14 max-w-2xl text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
            <CreditCard className="size-7" />
          </div>

          <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Renew your subscription
          </h1>

          <p className="mt-3 text-base leading-7 text-slate-500">
            Your subscription needs renewal to continue using
            your business workspace.
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-700">
            <Clock3 className="size-4" />
            Previous validity: {formattedExpiry}
          </div>
        </section>

        {/* Main content */}
        <section className="mx-auto mt-12 grid max-w-4xl gap-6 lg:grid-cols-[1fr_360px]">

          {/* Plan card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Your selected plan
                </p>

                <h2 className="mt-2 text-2xl font-bold text-slate-900">
                  {plan.name}
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  {plan.description ??
                    "Everything you need to manage your business."}
                </p>
              </div>

              <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                Current plan
              </span>
            </div>

            <div className="my-7 border-t border-slate-100" />

            <div>
              <p className="text-sm font-medium text-slate-500">
                Business workspace
              </p>

              <p className="mt-1 font-semibold text-slate-900">
                {data.business.name}
              </p>
            </div>

            <div className="my-7 border-t border-slate-100" />

            <div className="space-y-4">
              <div className="flex items-center gap-3 text-sm text-slate-700">
                <CheckCircle2 className="size-5 text-emerald-500" />
                Continue using your existing workspace
              </div>

              <div className="flex items-center gap-3 text-sm text-slate-700">
                <CheckCircle2 className="size-5 text-emerald-500" />
                Retain your existing business data
              </div>

              <div className="flex items-center gap-3 text-sm text-slate-700">
                <CheckCircle2 className="size-5 text-emerald-500" />
                Manual renewal with secure online payment
              </div>
            </div>
          </div>

          {/* Payment summary */}
          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900">
              Payment summary
            </h3>

            <div className="mt-6 flex items-center justify-between text-sm">
              <span className="text-slate-500">
                {plan.name}
              </span>

              <span className="font-semibold text-slate-900">
                {formattedPrice}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="text-slate-500">
                Billing interval
              </span>

              <span className="font-medium text-slate-900">
                {plan.billingInterval === "MONTHLY"
                  ? "Monthly"
                  : "Yearly"}
              </span>
            </div>

            <div className="my-6 border-t border-dashed border-slate-200" />

            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-900">
                Total payable
              </span>

              <span className="text-2xl font-bold text-blue-600">
                {formattedPrice}
              </span>
            </div>

            {error && (
              <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            {checkingPayment && (
              <p className="mt-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
                Payment received. Waiting for final confirmation...
              </p>
            )}

            <button
              onClick={handleRenewal}
              disabled={
                createOrder.isPending ||
                verifyPayment.isPending ||
                checkingPayment ||
                !isRazorpayLoaded
              }
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {createOrder.isPending ||
              verifyPayment.isPending ||
              !isRazorpayLoaded ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <>
                  Pay now
                  <ArrowRight className="size-4" />
                </>
              )}
            </button>

            <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="size-4 text-emerald-600" />
              Secure payment powered by Razorpay
            </div>
          </aside>
        </section>

        <p className="mt-10 text-center text-xs text-slate-400">
          Your subscription will be renewed only after payment confirmation.
        </p>
      </div>
    </main>
  );
}

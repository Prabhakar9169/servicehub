
import Link from "next/link";
import {
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export default function PaymentSuccessPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">

        {/* Brand */}
        <div className="flex items-center justify-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-xl bg-blue-600 text-white">
            <Sparkles className="size-5" />
          </div>

          <span className="text-xl font-bold tracking-tight text-slate-900">
            ServiceHub
          </span>
        </div>

        {/* Success icon */}
        <div className="mx-auto mt-10 flex size-20 items-center justify-center rounded-full bg-emerald-100">
          <CheckCircle2 className="size-11 text-emerald-600" />
        </div>

        {/* Content */}
        <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">
          Payment Successful!
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-500">
          Your subscription payment has been successfully
          confirmed. Thank you for choosing ServiceHub.
        </p>

        <p className="mt-3 text-sm leading-6 text-slate-500">
          Please log in again to continue using your
          business workspace.
        </p>

        {/* Login link */}
        <Link
          href="/login"
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          Continue to Login
          <ArrowRight className="size-4" />
        </Link>

        {/* Security */}
        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="size-4 text-emerald-600" />
          Secure payment confirmation
        </div>

      </div>
    </main>
  );
}

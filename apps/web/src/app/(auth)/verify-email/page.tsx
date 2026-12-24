
"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Loader2,
  Mail,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { useVerifySignupOtp } from "@/features/auth/hooks/use-verify-signup-otp";
import { useResendSignupOtp } from "@/features/auth/hooks/use-resend-signup-otp";
import { useAuthContext } from "@/features/auth/context/auth-context";

const OTP_LENGTH = 6;
const RESEND_DELAY = 300;

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const userId = searchParams.get("userId");
  const email = searchParams.get("email");

  const { verifySignupOtp } = useAuthContext();
  const verifyMutation = useVerifySignupOtp();
  const resendMutation = useResendSignupOtp();

  const [otp, setOtp] = useState<string[]>(
    Array(OTP_LENGTH).fill(""),
  );
  const [countdown, setCountdown] = useState(RESEND_DELAY);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!userId || !email) {
      router.replace("/signup");
    }
  }, [userId, email, router]);

  useEffect(() => {
    if (countdown <= 0) return;

    const timer = window.setInterval(() => {
      setCountdown((previous) => Math.max(0, previous - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [countdown]);

  const formattedTime = `${String(Math.floor(countdown / 60)).padStart(2, "0")}:${String(countdown % 60).padStart(2, "0")}`;

  function updateOtp(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);

    setOtp((previous) => {
      const updated = [...previous];
      updated[index] = digit;
      return updated;
    });

    setError("");

    if (digit && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handlePaste(event: React.ClipboardEvent<HTMLDivElement>) {
    event.preventDefault();

    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);

    if (!pasted) return;

    const updated = Array(OTP_LENGTH).fill("");

    pasted.split("").forEach((digit, index) => {
      updated[index] = digit;
    });

    setOtp(updated);
    setError("");

    inputRefs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
  }

  function handleKeyDown(
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>,
  ) {
    if (
      event.key === "Backspace" &&
      !otp[index] &&
      index > 0
    ) {
      inputRefs.current[index - 1]?.focus();
    }

    if (event.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  async function handleVerify() {
    const code = otp.join("");

    if (code.length !== OTP_LENGTH) {
      setError("Please enter the complete 6-digit verification code.");
      return;
    }

    if (!userId) return;

    setError("");

    try {
      await verifySignupOtp({
        userId,
        otp: code,
      });

      setSuccess(true);

     window.setTimeout(() => {
  router.replace("/plan");
}, 1200);
    } catch {
      setError("Invalid or expired OTP. Please try again.");
    }
  }

  async function handleResend() {
    if (!userId || countdown > 0 || resendMutation.isPending) return;

    setError("");
    setOtp(Array(OTP_LENGTH).fill(""));

    try {
      await resendMutation.mutateAsync({ userId });
      setCountdown(RESEND_DELAY);
      inputRefs.current[0]?.focus();
    } catch {
      setError("Unable to resend OTP. Please try again.");
    }
  }

  if (!userId || !email) {
    return null;
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 py-12">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl" />

      <div className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl sm:p-10">
        <Link
          href="/"
          className="mb-10 flex items-center justify-center gap-2"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
            <CalendarCheck className="h-5 w-5" />
          </span>
          <span className="text-2xl font-bold tracking-tight text-slate-900">
            ServiceHub
          </span>
        </Link>

        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            {success ? (
              <CheckCircle2 className="h-8 w-8" />
            ) : (
              <Mail className="h-8 w-8" />
            )}
          </div>

          <p className="mt-6 text-sm font-semibold tracking-wider text-blue-600">
            EMAIL VERIFICATION
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {success ? "Email verified!" : "Check your inbox"}
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            {success
              ? "Your account has been verified successfully."
              : "We have sent a 6-digit verification code to"}
          </p>

          {!success && (
            <p className="mt-2 break-all font-semibold text-slate-900">
              {email}
            </p>
          )}
        </div>

        {!success && (
          <>
            <div className="mt-9 space-y-3">
              <label className="text-sm font-semibold text-slate-700">
                Enter verification code
              </label>

              <div
                className="flex justify-center gap-2 sm:gap-3"
                onPaste={handlePaste}
              >
                {otp.map((digit, index) => (
                  <Input
                    key={index}
                    ref={(element) => {
                      inputRefs.current[index] = element;
                    }}
                    value={digit}
                    onChange={(event) =>
                      updateOtp(index, event.target.value)
                    }
                    onKeyDown={(event) => handleKeyDown(index, event)}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={1}
                    disabled={verifyMutation.isPending}
                    aria-label={`OTP digit ${index + 1}`}
                    className="h-12 w-11 rounded-xl border-slate-300 text-center text-lg font-bold focus-visible:border-blue-500 focus-visible:ring-blue-500 sm:h-14 sm:w-12"
                  />
                ))}
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-center text-sm text-red-600"
              >
                {error}
              </p>
            )}

            <Button
              type="button"
              onClick={handleVerify}
              disabled={otp.join("").length !== OTP_LENGTH || verifyMutation.isPending}
              className="mt-7 h-12 w-full text-base"
            >
              {verifyMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  Verify email
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>

            <div className="mt-7 text-center">
              <p className="text-sm text-slate-500">
                Didn't receive the code?
              </p>

              <div className="mt-3">
                {countdown > 0 ? (
                  <p className="text-sm font-medium text-slate-500">
                    Resend code in{" "}
                    <span className="font-bold tabular-nums text-blue-600">
                      {formattedTime}
                    </span>
                  </p>
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleResend}
                    disabled={resendMutation.isPending}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    {resendMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Resend verification code
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>

            <div className="mt-8 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
              <p className="text-xs leading-5 text-blue-800">
                Your verification code expires after 5 minutes.
                Never share your OTP with anyone.
              </p>
            </div>
          </>
        )}

        {success && (
          <div className="mt-8 rounded-xl border border-green-100 bg-green-50 p-4 text-center">
            <p className="text-sm font-medium text-green-700">
              Redirecting you to ServiceHub...
            </p>
          </div>
        )}

        <div className="mt-8 text-center">
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to signup
          </Link>
        </div>
      </div>
    </main>
  );
}


export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <VerifyEmailContent />
    </Suspense>
  );
}
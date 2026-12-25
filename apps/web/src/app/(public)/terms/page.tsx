
import Link from "next/link";
import { ArrowLeft, CalendarCheck } from "lucide-react";

export const metadata = {
  title: "Terms & Conditions | ServiceHub",
  description: "Terms and conditions for using ServiceHub.",
};

const sections = [
  {
    title: "1. Acceptance of Terms",
    content:
      "By creating an account or using ServiceHub, you agree to these Terms and Conditions. If you do not agree, you should not use the platform.",
  },
  {
    title: "2. About ServiceHub",
    content:
      "ServiceHub is a business management platform designed to help businesses manage their operations, customers, staff, services, bookings and related activities.",
  },
  {
    title: "3. Account Registration",
    content:
      "You must provide accurate and complete information when creating an account. You are responsible for maintaining the confidentiality of your login credentials and for activities performed through your account. You must notify us if you suspect unauthorized access.",
  },
  {
    title: "4. Email Verification",
    content:
      "You may be required to verify your email address before accessing certain features. You are responsible for providing an email address that you can access.",
  },
  {
    title: "5. Business Data and Responsibilities",
    content:
      "You are responsible for the accuracy, legality and authorization of information that you add to ServiceHub, including customer, employee, service and booking information. You must have the necessary permission to store and process information belonging to other individuals.",
  },
  {
    title: "6. Subscription and Payments",
    content:
      "Certain features may require a paid subscription. Applicable plan prices, billing periods and trial conditions will be displayed before subscription or renewal. Payments may be processed through third-party payment providers. Subscription access may be restricted or suspended if payment is not completed or the subscription expires.",
  },
  {
    title: "7. Acceptable Use",
    content:
      "You must not misuse the platform, attempt unauthorized access, interfere with its operation, upload malicious content, violate applicable laws or use ServiceHub to infringe the rights of others.",
  },
  {
    title: "8. Service Availability",
    content:
      "We aim to keep ServiceHub available and reliable, but uninterrupted access is not guaranteed. Maintenance, technical problems, security incidents or third-party service failures may temporarily affect availability.",
  },
  {
    title: "9. Suspension and Termination",
    content:
      "We may restrict or suspend access where necessary to protect the platform, its users or comply with applicable law. You may stop using the service at any time, subject to applicable subscription and payment terms.",
  },
  {
    title: "10. Intellectual Property",
    content:
      "ServiceHub's platform, branding, design and software are protected by applicable intellectual property laws. You may not copy, distribute or commercially exploit these materials without authorization.",
  },
  {
    title: "11. Limitation of Liability",
    content:
      "To the extent permitted by applicable law, ServiceHub will not be liable for indirect or consequential losses arising from the use or inability to use the platform. Nothing in these terms excludes liability that cannot legally be excluded.",
  },
  {
    title: "12. Changes to These Terms",
    content:
      "We may update these terms from time to time. Updated terms will be published on this page. Continued use of ServiceHub after changes take effect constitutes acceptance of the updated terms, where permitted by law.",
  },
  {
    title: "13. Governing Law",
    content:
      "These terms are governed by the applicable laws of India, subject to applicable consumer protection and other mandatory legal rights.",
  },
  {
    title: "14. Contact",
    content:
      "For questions about these terms, contact the ServiceHub support team at [your support email address].",
  },
];

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/signup"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to signup
        </Link>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <Link href="/" className="mb-8 inline-flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <CalendarCheck className="h-5 w-5" />
            </span>
            <span className="text-xl font-bold text-slate-900">
              ServiceHub
            </span>
          </Link>

          <p className="text-sm font-semibold text-blue-600">
            LEGAL
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Terms & Conditions
          </h1>

          <p className="mt-3 text-sm text-slate-500">
            Last updated: December 25, 2026
          </p>

          <p className="mt-6 leading-7 text-slate-600">
            Welcome to ServiceHub. These terms explain the conditions
            that apply when you access or use our platform.
          </p>

          <div className="mt-10 space-y-8">
            {sections.map((section) => (
              <section key={section.title}>
                <h2 className="text-lg font-semibold text-slate-900">
                  {section.title}
                </h2>
                <p className="mt-2 leading-7 text-slate-600">
                  {section.content}
                </p>
              </section>
            ))}
          </div>

          <div className="mt-10 border-t border-slate-200 pt-6">
            <Link
              href="/privacy"
              className="text-sm font-semibold text-blue-600 hover:underline"
            >
              Read our Privacy Policy →
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}


import Link from "next/link";
import { ArrowLeft, CalendarCheck } from "lucide-react";

export const metadata = {
  title: "Privacy Policy | ServiceHub",
  description: "Learn how ServiceHub collects and uses information.",
};

const sections = [
  {
    title: "1. Introduction",
    content:
      "This Privacy Policy explains how ServiceHub collects, uses, stores and protects information when you use our platform. By using ServiceHub, you acknowledge the practices described here.",
  },
  {
    title: "2. Information We Collect",
    content:
      "We may collect account information such as your name, email address, phone number and password credentials. We may also process business information, staff details, customer information, service details and booking records that you or your authorized team members add to the platform.",
  },
  {
    title: "3. Technical Information",
    content:
      "When you use ServiceHub, technical information such as IP address, browser type, device information, access logs and diagnostic information may be collected to operate, maintain and secure the platform.",
  },
  {
    title: "4. How We Use Information",
    content:
      "We use information to create and manage accounts, verify email addresses, provide business management features, manage subscriptions, process payments, provide customer support, troubleshoot issues, maintain security and improve our services.",
  },
  {
    title: "5. Password and Account Security",
    content:
      "Passwords are stored using password hashing rather than as readable plain text. Authentication information is used to maintain secure sessions. You should keep your login credentials confidential and use a strong, unique password.",
  },
  {
    title: "6. Sharing of Information",
    content:
      "We do not sell your personal information. Information may be shared with service providers that help us operate ServiceHub, such as hosting, database, email delivery and payment processing providers. Information may also be disclosed where required by law or necessary to protect the rights and security of users and the platform.",
  },
  {
    title: "7. Payments",
    content:
      "Payments may be handled by third-party payment providers. Payment information submitted to those providers is subject to their own privacy policies and security practices. ServiceHub may receive transaction references and payment status information needed to manage subscriptions.",
  },
  {
    title: "8. Data Retention",
    content:
      "We retain information for as long as reasonably necessary to provide the service, maintain accounts, meet legal obligations, resolve disputes and enforce our agreements. Retention periods may vary depending on the type of information and applicable requirements.",
  },
  {
    title: "9. Cookies and Similar Technologies",
    content:
      "ServiceHub may use cookies or similar technologies required for authentication, session management, security and platform functionality. Browser settings may allow you to control certain cookies, although disabling essential cookies may affect the service.",
  },
  {
    title: "10. Your Choices and Rights",
    content:
      "Subject to applicable law, you may request access to, correction of or deletion of your personal information. You may also contact us with questions about how your information is processed. Some information may need to be retained where required by law or for legitimate operational purposes.",
  },
  {
    title: "11. Third-Party Services",
    content:
      "ServiceHub may integrate with third-party services. Their handling of information is governed by their own terms and privacy policies. We encourage you to review those policies before using their services.",
  },
  {
    title: "12. Children's Privacy",
    content:
      "ServiceHub is intended for business users and is not designed for children. We do not knowingly collect personal information from children in violation of applicable law.",
  },
  {
    title: "13. Changes to This Policy",
    content:
      "We may update this Privacy Policy when our practices or legal requirements change. The latest version will be published on this page with an updated revision date.",
  },
  {
    title: "14. Contact Us",
    content:
      "For privacy-related questions or requests, contact the ServiceHub support team at [your support email address].",
  },
];

export default function PrivacyPage() {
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
            Privacy Policy
          </h1>

          <p className="mt-3 text-sm text-slate-500">
            Last updated: December 25, 2026
          </p>

          <p className="mt-6 leading-7 text-slate-600">
            Your privacy matters to us. This policy describes what
            information ServiceHub handles and how we use it to
            provide and improve our services.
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
              href="/terms"
              className="text-sm font-semibold text-blue-600 hover:underline"
            >
              Read our Terms & Conditions →
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

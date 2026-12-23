
import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";

const navigation = [
  { label: "Home", href: "/" },
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
];

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-white text-slate-950">
      <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex size-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
              <CalendarDays className="size-5" />
            </div>

            <span className="text-xl font-bold tracking-tight">
              Service<span className="text-indigo-600">Hub</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-slate-600 transition hover:text-indigo-600"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="inline-flex h-10 items-center justify-center rounded-lg px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 sm:px-4"
            >
              Log in
            </Link>

            <Link
              href="/signup"
              className="inline-flex h-10 items-center justify-center rounded-xl bg-indigo-600 px-3 text-sm font-semibold text-white transition hover:bg-indigo-700 sm:px-5"
            >
              Get started
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </div>
        </div>
      </header>

      <main>{children}</main>

      <footer className="border-t border-slate-800 bg-slate-950 text-white">
        <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-4">
              <Link href="/" className="flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-xl bg-indigo-600">
                  <CalendarDays className="size-5" />
                </div>
                <span className="text-xl font-bold">
                  Service<span className="text-indigo-400">Hub</span>
                </span>
              </Link>

              <p className="max-w-xs text-sm leading-6 text-slate-400">
                Everything your service business needs to grow, manage and
                deliver better customer experiences.
              </p>
            </div>

            <div>
              <h3 className="mb-4 font-semibold">Product</h3>
              <div className="flex flex-col gap-3 text-sm text-slate-400">
                <Link href="/features" className="hover:text-white">Features</Link>
                <Link href="/pricing" className="hover:text-white">Pricing</Link>
                <Link href="/signup" className="hover:text-white">Get started</Link>
              </div>
            </div>

            <div>
              <h3 className="mb-4 font-semibold">Company</h3>
              <div className="flex flex-col gap-3 text-sm text-slate-400">
                <Link href="/contact" className="hover:text-white">Contact us</Link>
                <Link href="/about" className="hover:text-white">About us</Link>
              </div>
            </div>

            <div>
              <h3 className="mb-4 font-semibold">Get started</h3>
              <p className="mb-4 text-sm leading-6 text-slate-400">
                Start managing your business with a simpler workflow.
              </p>

              <Link
                href="/signup"
                className="inline-flex h-10 items-center justify-center rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Create your account
              </Link>
            </div>
          </div>

          <div className="mt-12 flex flex-col justify-between gap-4 border-t border-slate-800 pt-6 text-sm text-slate-500 sm:flex-row">
            <p>
              © {new Date().getFullYear()} ServiceHub. All rights reserved.
            </p>

            <div className="flex gap-6">
              <Link href="/privacy" className="hover:text-white">Privacy</Link>
              <Link href="/terms" className="hover:text-white">Terms</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

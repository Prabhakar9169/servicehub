"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  CalendarCheck,
  CalendarDays,
  Users,
  UserRound,
  CreditCard,
  Settings,
  LogOut,
  Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuthContext } from "@/features/auth/context/auth-context";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";

const navigationItems = [
  { title: "Overview", href: "/owner", icon: LayoutDashboard },
  { title: "Services", href: "/owner/services", icon: BriefcaseBusiness },
  { title: "Bookings", href: "/owner/bookings", icon: CalendarDays },
  { title: "Staff", href: "/owner/staff", icon: Users },
  { title: "Professions", href: "/owner/professions", icon: BriefcaseBusiness },
  { title: "Customers", href: "/owner/customers", icon: UserRound },
  { title: "Subscription", href: "/owner/subscription", icon: CreditCard },
  { title: "Settings", href: "/owner/settings", icon: Settings },
];

interface OwnerSidebarProps {
  className?: string;
}

export function OwnerSidebar({ className }: OwnerSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const { logout } = useAuthContext();
  const { data: user } = useCurrentUser();

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logout();
      router.replace("/login");
    } catch {
      setIsLoggingOut(false);
    }
  };

  return (
    <aside
      className={cn(
        "flex h-full w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:w-72",
        className,
      )}
    >
      {/* Logo */}
      <div className="flex h-16 shrink-0 items-center border-b border-slate-200 px-6 lg:h-18">
        <Link href="/owner" className="flex min-w-0 items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
            <CalendarCheck className="size-5" />
          </div>

          <h2 className="text-lg font-bold tracking-tight text-slate-900 lg:text-xl">
            ServiceHub
          </h2>
        </Link>
      </div>

      {/* Navigation (scrolls on short screens) */}
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5">
        <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        <nav className="space-y-1.5">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            const isActive =
              pathname === item.href ||
              (item.href !== "/owner" && pathname.startsWith(`${item.href}/`));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all lg:py-3 lg:text-base",
                  isActive
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                    : "text-slate-600 hover:bg-blue-50 hover:text-blue-700",
                )}
              >
                <Icon className="size-4.5 lg:size-5" />
                {item.title}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User and Logout (mobile/tablet drawer only, desktop uses the header) */}
      <div className="shrink-0 space-y-3 border-t border-slate-200 p-4 lg:hidden">
        <div className="flex items-center gap-3 rounded-xl bg-blue-50 p-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600">
            <UserRound className="size-4" />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              {user?.name || "Owner"}
            </p>
            <p className="text-xs text-slate-500">Business Owner</p>
          </div>
        </div>

        <Button
          variant="outline"
          className="h-11 w-full border-slate-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          onClick={handleLogout}
          disabled={isLoggingOut}
        >
          {isLoggingOut ? (
            <Loader2 className="mr-2 size-4 animate-spin" />
          ) : (
            <LogOut className="mr-2 size-4" />
          )}

          {isLoggingOut ? "Logging out..." : "Logout"}
        </Button>
      </div>
    </aside>
  );
}
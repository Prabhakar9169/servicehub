
"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, Menu } from "lucide-react";

import { OwnerSidebar } from "@/components/owner/owner-sidebar";
import { OwnerHeader } from "@/components/owner/owner-header";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

import { useAuthContext } from "@/features/auth/context/auth-context";
import { useMyBusinesses } from "@/features/business/hooks/use-my-businesses";

interface OwnerLayoutProps {
  children: React.ReactNode;
}

export default function OwnerLayout({
  children,
}: OwnerLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { user, isAuthenticated, isLoading } = useAuthContext();

  const isAdmin = user?.platformRole === "ADMIN";

  const businessesQuery = useMyBusinesses(
    !isLoading && isAuthenticated && !isAdmin,
  );

  console.log("businessesQuery", businessesQuery.data);
  console.log("user", user);
  // Check OWNER membership
  const ownerMembership = user?.businesses?.find(
    (membership) => membership.role === "OWNER",
  );

  const hasOwnerAccess =
    businessesQuery.data?.some(
      (membership) => membership.role === "OWNER",
    ) ?? false;

  // Subscription from authenticated user
  const subscription = businessesQuery.data?.[0]?.business?.subscriptions?.[0];

  // Subscription status check
  const isSubscriptionActive =
    subscription?.status === "ACTIVE" ||
    subscription?.status === "TRIALING";

  // Expiry date check
  const isSubscriptionNotExpired =
    subscription?.currentPeriodEnd
      ? new Date(subscription.currentPeriodEnd).getTime() > Date.now()
      : false;

  const hasValidSubscription =
    !!subscription &&
    isSubscriptionActive &&
    isSubscriptionNotExpired;

  

  const businessName =
    businessesQuery.data?.[0]?.business.name || "Owner";

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Route protection
  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }

    if (isAdmin) {
      router.replace("/admin");
      return;
    }

    if (businessesQuery.isPending) return;

    if (businessesQuery.isError) return;

    if (!hasOwnerAccess) {
      router.replace("/user");
      return;
    }

    if (!hasValidSubscription) {
      router.replace("/renew-subscription");
    }
  }, [
    isLoading,
    isAuthenticated,
    isAdmin,
    businessesQuery.isPending,
    businessesQuery.isError,
    hasOwnerAccess,
    hasValidSubscription,
    router,
  ]);

  // Prevent protected content from rendering before validation
  if (
    isLoading ||
    !isAuthenticated ||
    isAdmin ||
    businessesQuery.isPending ||
    businessesQuery.isError ||
    !hasOwnerAccess ||
    !hasValidSubscription
  ) {
    return (
      <div className="flex h-dvh items-center justify-center overflow-hidden bg-background">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-muted/30">
      {/* Desktop Sidebar */}
      <div className="hidden h-full shrink-0 overflow-hidden lg:block">
        <OwnerSidebar />
      </div>

      {/* Mobile Sidebar */}
      <Sheet
        open={mobileMenuOpen}
        onOpenChange={setMobileMenuOpen}
      >
        <SheetContent
          side="left"
          className="w-72 max-w-[85vw] gap-0 p-0 lg:hidden"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Navigation menu</SheetTitle>
            <SheetDescription>
              Browse the owner dashboard sections.
            </SheetDescription>
          </SheetHeader>

          <OwnerSidebar className="w-full border-r-0" />
        </SheetContent>
      </Sheet>

      {/* Main Layout */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {/* Desktop Header */}
        <div className="hidden shrink-0 lg:block">
          <OwnerHeader />
        </div>

        {/* Mobile Header */}
        <div className="flex h-14 shrink-0 items-center gap-3 border-b bg-background px-4 lg:hidden">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </Button>

          <span className="truncate text-base font-semibold tracking-tight">
            {businessName}
          </span>
        </div>

        {/* Page Content */}
        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Loader2, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuthContext } from "@/features/auth/context/auth-context";
import { useMyBusinesses } from "@/features/business/hooks/use-my-businesses";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";

export function OwnerHeader() {
  const router = useRouter();
  const { logout } = useAuthContext();
  const { data: ownerBusiness } = useMyBusinesses();
  const { data: user } = useCurrentUser();

  console.log("ownerBusiness", ownerBusiness);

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
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white/80 px-4 backdrop-blur sm:px-6 lg:h-18 lg:px-8">
      <div className="min-w-0">
        <h1 className="truncate text-base font-bold tracking-tight text-slate-900 sm:text-lg lg:text-xl">
          {ownerBusiness?.[0]?.business.name || "Owner"}
        </h1>

        <p className="text-xs text-slate-500 lg:text-sm">
          Manage your business operations
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-full border border-blue-200 bg-blue-50 py-1.5 pl-1.5 pr-4 sm:flex">
          <span className="flex size-7 items-center justify-center rounded-full bg-blue-600 text-white lg:size-8">
            <UserRound className="size-4" />
          </span>
          <span className="text-xs font-semibold text-blue-700 lg:text-sm">
            {user?.name || "Owner"}
          </span>
        </div>

        <Button
          variant="outline"
          size="sm"
          className="h-10 border-slate-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 lg:text-sm"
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
    </header>
  );
}
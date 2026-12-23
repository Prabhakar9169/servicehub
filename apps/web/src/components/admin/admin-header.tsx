
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, LogOut, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuthContext } from "@/features/auth/context/auth-context";

export function AdminHeader() {
  const router = useRouter();
  const { logout } = useAuthContext();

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
    <header className="flex h-16 items-center justify-between border-b bg-background px-6">
      <div>
        <h1 className="text-lg font-semibold tracking-tight">
          Admin Dashboard
        </h1>
        <p className="text-xs text-muted-foreground">
          Manage your ServiceHub platform
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-full border px-3 py-1.5 sm:flex">
          <ShieldCheck className="size-4 text-primary" />
          <span className="text-xs font-semibold">
            Administrator
          </span>
        </div>

        <Button
          variant="outline"
          size="sm"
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

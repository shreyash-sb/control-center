"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { getToken } from "@/lib/api";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [authState, setAuthState] = useState<"checking" | "authed" | "guest">("checking");

  const isLoginPage = pathname === "/login";

  useEffect(() => {
    const token = getToken();
    if (!token && !isLoginPage) {
      setAuthState("guest");
      router.replace("/login");
    } else {
      setAuthState("authed");
    }
  }, [pathname, isLoginPage, router]);

  if (authState === "checking" || (!isLoginPage && authState === "guest")) {
    return <div className="min-h-screen bg-slate-950" />;
  }

  if (isLoginPage) {
    return <main className="min-h-screen bg-slate-950">{children}</main>;
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

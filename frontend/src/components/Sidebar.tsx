"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  PlusCircle,
  History,
  Info,
  Settings,
  LogOut,
  Menu,
  X,
  Server,
} from "lucide-react";
import { clearToken, getStoredUser } from "@/lib/api";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    setUser(getStoredUser());
    const syncUser = () => setUser(getStoredUser());
    window.addEventListener("pcc-user-updated", syncUser);
    return () => window.removeEventListener("pcc-user-updated", syncUser);
  }, [pathname]);

  const navItems = [
    { label: "Dashboard", href: "/", icon: LayoutDashboard },
    { label: "Add Project", href: "/projects/new", icon: PlusCircle },
    { label: "Activity", href: "/activity", icon: History },
    { label: "About", href: "/about", icon: Info },
    { label: "Settings", href: "/settings", icon: Settings },
  ];

  const handleLogout = () => {
    clearToken();
    router.replace("/login");
  };

  const navContent = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-300 border-r border-slate-800">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 text-white font-bold text-lg tracking-tight hover:opacity-90"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-sky-500/20">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <div className="leading-tight">Control Center</div>
            <div className="text-[10px] text-slate-400 font-normal uppercase tracking-wider">
              Personal App Hub
            </div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="md:hidden text-slate-400 hover:text-white p-2"
          aria-label="Close navigation"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto" aria-label="Main Navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition min-h-[44px] ${
                isActive
                  ? "bg-sky-600 text-white shadow-lg shadow-sky-600/30 font-semibold"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/80"
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? "text-white" : "text-slate-400"}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Footer / Sign Out */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/40">
        <div className="flex items-center justify-between gap-3 px-2 py-2 mb-2">
          <div className="truncate">
            <div className="text-xs font-semibold text-white truncate">
              {user?.name || "Owner"}
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              {user?.email || "Signed in"}
            </div>
          </div>
          <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-sm" title="Online" />
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs font-medium text-rose-300 hover:text-white hover:bg-rose-950/50 border border-rose-900/40 transition min-h-[44px]"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40">
        <Link href="/" className="flex items-center gap-2.5 font-bold text-base">
          <div className="w-7 h-7 rounded-lg bg-sky-500 flex items-center justify-center">
            <Server className="w-4 h-4" />
          </div>
          <span>Control Center</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="p-2 text-slate-300 hover:text-white rounded-lg hover:bg-slate-800 min-h-[44px] min-w-[44px] flex items-center justify-center"
          aria-label="Open navigation menu"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:block w-64 shrink-0 h-screen sticky top-0 z-30">
        {navContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}

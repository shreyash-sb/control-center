"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Server,
  Lock,
  Mail,
  ShieldAlert,
  ArrowRight,
  UserPlus,
  LogIn,
  User,
  RefreshCw,
  Eye,
  EyeOff,
} from "lucide-react";
import { fetchApi, setToken, setStoredUser } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();

  const [checking, setChecking] = useState(true);
  const [mode, setMode] = useState<"setup" | "login">("login");
  const [connectionWarning, setConnectionWarning] = useState<string | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkSetupStatus = useCallback(async () => {
    setChecking(true);
    setConnectionWarning(null);
    try {
      const res = await fetchApi<{ needsSetup: boolean }>("/auth/setup-status");
      setMode(res.needsSetup ? "setup" : "login");
    } catch (err: any) {
      setConnectionWarning(
        err?.message ||
          "Server is waking up. You can wait a few seconds and retry, or submit below."
      );
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    checkSetupStatus();
  }, [checkSetupStatus]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    try {
      const isSetup = mode === "setup";
      const endpoint = isSetup ? "/auth/register" : "/auth/login";
      const payload: Record<string, string> = {
        email: trimmedEmail,
        password,
      };
      if (isSetup && name.trim()) {
        payload.name = name.trim();
      }

      const data = await fetchApi<{ token: string; user: any }>(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setToken(data.token);
      setStoredUser(data.user);
      router.replace("/");
    } catch (err: any) {
      const message = err?.message || "Could not sign in right now. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const isSetup = mode === "setup";

  return (
    <div className="min-h-screen bg-slate-950 relative overflow-hidden flex flex-col items-center justify-center p-4">
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-sky-500/15 blur-3xl rounded-full" />

      <div className="relative w-full max-w-md space-y-6 bg-slate-900/90 backdrop-blur border border-slate-800 rounded-3xl p-7 sm:p-9 shadow-2xl text-white">
        {/* Brand Header */}
        <div className="text-center space-y-2.5">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white mx-auto shadow-lg shadow-sky-500/25">
            <Server className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-white">
              Project Control Center
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              {checking
                ? "Connecting to your workspace..."
                : isSetup
                ? "Create your personal account to start organizing your projects."
                : "Sign in to access and launch your deployed projects"}
            </p>
          </div>
        </div>

        {/* Always-available Sign In / Create Account Toggle */}
        <div className="flex bg-slate-800/80 p-1 rounded-xl border border-slate-700/60">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition min-h-[36px] ${
              !isSetup ? "bg-sky-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("setup");
              setError(null);
            }}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition min-h-[36px] ${
              isSetup ? "bg-sky-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Create Account</span>
          </button>
        </div>

        {connectionWarning && !error && (
          <div className="p-3.5 rounded-xl bg-amber-950/50 border border-amber-800/70 text-amber-200 text-xs flex items-center justify-between gap-2">
            <span className="leading-relaxed">{connectionWarning}</span>
            <button
              type="button"
              onClick={checkSetupStatus}
              className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-900/80 hover:bg-amber-800 text-white font-semibold transition"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-200 text-xs flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {isSetup && (
            <div className="space-y-1.5">
              <label
                htmlFor="ownerName"
                className="block text-xs font-semibold text-slate-300 uppercase tracking-wider"
              >
                Your Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="ownerName"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Shreyash"
                  className="w-full pl-10 pr-4 py-3 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 min-h-[44px]"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="emailAddress"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="emailAddress"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-3 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 min-h-[44px]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="passwordInput"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="passwordInput"
                type={showPassword ? "text" : "password"}
                required
                autoComplete={isSetup ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full pl-10 pr-11 py-3 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 min-h-[44px]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 p-1"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-sky-600 hover:bg-sky-500 text-white rounded-xl font-bold text-sm transition shadow-lg shadow-sky-600/30 disabled:opacity-50 min-h-[44px]"
          >
            <span>
              {loading
                ? isSetup
                  ? "Creating Account..."
                  : "Signing In..."
                : isSetup
                ? "Create Account & Enter"
                : "Sign In"}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {isSetup && (
          <p className="text-[11px] text-slate-400 text-center leading-relaxed">
            Your saved projects and activity history remain private to your own account.
          </p>
        )}
      </div>
    </div>
  );
}

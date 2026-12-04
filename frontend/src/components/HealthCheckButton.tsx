"use client";

import React, { useState } from "react";
import { RefreshCw, CheckCircle2, AlertTriangle, XCircle, Info } from "lucide-react";
import { fetchApi } from "@/lib/api";

interface HealthCheckButtonProps {
  projectId: string;
  projectName: string;
  isInactive?: boolean;
  onCheckCompleted?: (result: any) => void;
  size?: "sm" | "md";
}

export function HealthCheckButton({
  projectId,
  projectName,
  onCheckCompleted,
  size = "md",
}: HealthCheckButtonProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCheck = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await fetchApi<any>(`/projects/${projectId}/check`, {
        method: "POST",
      });

      setResult(data.result);
      onCheckCompleted?.(data.project);
    } catch (err: any) {
      setError(err?.message || "Could not check this site right now.");
    } finally {
      setLoading(false);
    }
  };

  const getSummaryLabel = (res: any) => {
    if (res.wasManuallyInactive) return "Paused manually";
    if (res.status === "Active") return "Site is online";
    if (res.status === "Degraded") {
      return res.statusCode >= 400 ? `Warning (${res.statusCode})` : "Slow response";
    }
    return "Site unreachable";
  };

  return (
    <div className="inline-flex flex-col gap-1.5">
      <button
        type="button"
        onClick={handleCheck}
        disabled={loading}
        className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition focus:outline-none focus:ring-2 focus:ring-sky-500 ${
          size === "sm"
            ? "px-3 py-1.5 text-xs bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-200 min-h-[38px]"
            : "px-4 py-2.5 text-sm bg-white text-slate-800 hover:bg-slate-50 border border-slate-300 shadow-sm min-h-[44px]"
        } disabled:opacity-60`}
        title={`Check live status for ${projectName}`}
      >
        <RefreshCw className={`w-4 h-4 text-slate-600 ${loading ? "animate-spin text-sky-600" : ""}`} />
        <span>{loading ? "Checking..." : "Check Status"}</span>
      </button>

      {result && (
        <div
          className={`text-xs px-3 py-2 rounded-xl border flex items-start gap-2 ${
            result.wasManuallyInactive
              ? "bg-slate-50 text-slate-700 border-slate-200"
              : result.status === "Active"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : result.status === "Degraded"
              ? "bg-amber-50 text-amber-800 border-amber-200"
              : "bg-rose-50 text-rose-800 border-rose-200"
          }`}
        >
          {result.wasManuallyInactive ? (
            <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          ) : result.status === "Active" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : result.status === "Degraded" ? (
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          ) : (
            <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          )}
          <div className="flex-1">
            <span className="font-semibold">{getSummaryLabel(result)}</span>
            {result.responseTime ? ` · ${result.responseTime}ms` : ""}
            {result.wasManuallyInactive && (
              <span className="block text-[11px] text-slate-500 mt-0.5">
                Kept as Inactive because you paused it manually.
              </span>
            )}
          </div>
        </div>
      )}

      {error && (
        <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl">
          {error}
        </div>
      )}
    </div>
  );
}

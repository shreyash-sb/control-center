"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, AlertCircle, RefreshCw, History, Search, X } from "lucide-react";
import { fetchApi } from "@/lib/api";
import { formatActivityAction, formatRelativeTime } from "@/lib/formatters";

const ACTIVITY_FILTERS = [
  { key: "ALL", label: "All Activity" },
  { key: "PROJECT_CREATED", label: "Created" },
  { key: "PROJECT_OPENED", label: "Opened" },
  { key: "WORKING", label: "Works Correctly" },
  { key: "ERRORS", label: "Errors" },
  { key: "PROJECT_UPDATED", label: "Updated" },
  { key: "PROJECT_DELETED", label: "Deleted" },
] as const;

export default function ActivityPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");

  const loadLogs = () => {
    setLoading(true);
    setError(null);
    fetchApi<any[]>("/activity?limit=150")
      .then((data) => setLogs(data || []))
      .catch((err: any) => setError(err?.message || "Could not load recent activity."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const counts = useMemo(() => {
    const map: Record<string, number> = {
      ALL: logs.length,
      PROJECT_CREATED: 0,
      PROJECT_OPENED: 0,
      WORKING: 0,
      ERRORS: 0,
      PROJECT_UPDATED: 0,
      PROJECT_DELETED: 0,
    };
    logs.forEach((l) => {
      if (l.action === "PROJECT_CREATED") map.PROJECT_CREATED++;
      if (l.action === "PROJECT_OPENED") map.PROJECT_OPENED++;
      if (l.action === "SITE_HEALTHY" || l.action === "HEALTH_CHECK") map.WORKING++;
      if (l.action === "SITE_ERROR" || l.status === "error") map.ERRORS++;
      if (l.action === "PROJECT_UPDATED" || l.action === "STATUS_CHANGE" || l.action === "NOTES_UPDATED") {
        map.PROJECT_UPDATED++;
      }
      if (l.action === "PROJECT_DELETED") map.PROJECT_DELETED++;
    });
    return map;
  }, [logs]);

  const filteredLogs = useMemo(() => {
    return logs.filter((l) => {
      if (filter === "PROJECT_CREATED" && l.action !== "PROJECT_CREATED") return false;
      if (filter === "PROJECT_OPENED" && l.action !== "PROJECT_OPENED") return false;
      if (filter === "WORKING" && l.action !== "SITE_HEALTHY" && l.action !== "HEALTH_CHECK") return false;
      if (filter === "ERRORS" && l.action !== "SITE_ERROR" && l.status !== "error") return false;
      if (
        filter === "PROJECT_UPDATED" &&
        l.action !== "PROJECT_UPDATED" &&
        l.action !== "STATUS_CHANGE" &&
        l.action !== "NOTES_UPDATED"
      ) {
        return false;
      }
      if (filter === "PROJECT_DELETED" && l.action !== "PROJECT_DELETED") return false;

      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const projName = (l.project?.name || l.projectName || "").toLowerCase();
        const details = (l.details || "").toLowerCase();
        if (!projName.includes(q) && !details.includes(q)) return false;
      }

      return true;
    });
  }, [logs, filter, search]);

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
            Activity Center
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Track projects created, opened, updated, deleted, working checks, and errors
          </p>
        </div>

        <button
          type="button"
          onClick={loadLogs}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition min-h-[44px]"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-sky-600" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Smart Filter Tabs + Search */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {ACTIVITY_FILTERS.map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition min-h-[38px] ${
                  active
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                    active ? "bg-white/20 text-white" : "bg-white text-slate-600"
                  }`}
                >
                  {counts[tab.key] || 0}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search activity by project name or message..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition min-h-[44px]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={loadLogs}
            className="self-start sm:self-auto px-3 py-1.5 bg-amber-900 text-white rounded-lg font-semibold hover:bg-amber-800 transition"
          >
            Try Again
          </button>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        {loading ? (
          <div className="text-center py-12 text-slate-400 text-sm">
            Loading activity history...
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
              <History className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">
                {logs.length === 0 ? "No activity yet" : "No matching activity"}
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                {logs.length === 0
                  ? "Created, opened, updated, healthy check, error, and deleted events will show up here automatically."
                  : "Try choosing a different filter or clearing your search text."}
              </p>
            </div>
          </div>
        ) : (
          <div className="relative border-l-2 border-slate-200 ml-3 space-y-5">
            {filteredLogs.map((log) => {
              const meta = formatActivityAction(log.action);
              const linkedProjectId =
                typeof log.projectId === "string"
                  ? log.projectId
                  : log.projectId?.id || log.projectId?._id;
              const displayName = log.project?.name || log.projectName;

              return (
                <div key={log.id || log._id} className="relative pl-6">
                  <span
                    className={`absolute -left-[9px] top-1.5 w-4 h-4 rounded-full border-2 border-white ${meta.dotColor} shadow-sm`}
                  />
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${meta.badgeStyle}`}>
                          {meta.label}
                        </span>
                        {displayName &&
                          (linkedProjectId ? (
                            <Link
                              href={`/projects/${linkedProjectId}`}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-900 hover:underline"
                            >
                              <span>{displayName}</span>
                              <ArrowUpRight className="w-3 h-3" />
                            </Link>
                          ) : (
                            <span className="text-xs font-semibold text-slate-700">
                              {displayName}
                            </span>
                          ))}
                      </div>
                      <span
                        className="text-xs text-slate-400"
                        title={new Date(log.createdAt).toLocaleString()}
                      >
                        {formatRelativeTime(log.createdAt)}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed">{log.details}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

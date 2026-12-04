"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Globe,
  ExternalLink,
  FileCode,
  Lock,
  Edit3,
  Trash2,
  MapPin,
  ShieldAlert,
  Server,
  Layers,
  History,
  ArrowLeft,
  Copy,
  Check,
  Star,
  Link2,
} from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import { EnvironmentBadge } from "./EnvironmentBadge";
import { HealthCheckButton } from "./HealthCheckButton";
import { fetchApi } from "@/lib/api";
import { formatActivityAction } from "@/lib/formatters";

interface ProjectDetailViewProps {
  initialProject: any;
}

export function ProjectDetailView({ initialProject }: ProjectDetailViewProps) {
  const router = useRouter();
  const [project, setProject] = useState(initialProject);
  const [activeTab, setActiveTab] = useState<"details" | "activity">("details");

  const [isEditingReadme, setIsEditingReadme] = useState(false);
  const [readmeDraft, setReadmeDraft] = useState(project.readme || "");
  const [savingReadme, setSavingReadme] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const id = project.id || project._id;

  const trackOpen = (target: string) => {
    fetchApi(`/projects/${id}/open`, {
      method: "POST",
      body: JSON.stringify({ target }),
    }).catch(() => {});
  };

  const handleCopyUrl = async (key: string, url: string) => {
    try {
      await navigator.clipboard?.writeText(url);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setActionError("Could not copy link automatically.");
    }
  };

  const handleSaveReadme = async () => {
    setSavingReadme(true);
    setActionError(null);
    try {
      const updated = await fetchApi<any>(`/projects/${id}/readme`, {
        method: "PATCH",
        body: JSON.stringify({ readme: readmeDraft }),
      });
      setProject((prev: any) => ({
        ...prev,
        readme: readmeDraft,
        activityLogs: updated.activityLogs || prev.activityLogs,
      }));
      setIsEditingReadme(false);
    } catch (err: any) {
      setActionError(err?.message || "Could not save README changes.");
    } finally {
      setSavingReadme(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setActionError(null);
    try {
      await fetchApi(`/projects/${id}`, {
        method: "DELETE",
      });
      router.push("/");
      router.refresh();
    } catch (err: any) {
      setActionError(err?.message || "Could not delete project.");
      setDeleting(false);
    }
  };

  const handleHealthCheckCompleted = (updatedProject: any) => {
    if (updatedProject) {
      setProject(updatedProject);
    }
  };

  const handleTogglePin = async () => {
    setActionError(null);
    try {
      const updated = await fetchApi<any>(`/projects/${id}/pin`, {
        method: "PATCH",
      });
      setProject((prev: any) => ({
        ...prev,
        isPinned: updated.isPinned,
      }));
    } catch (err: any) {
      setActionError(err?.message || "Could not update pin state.");
    }
  };

  return (
    <div className="space-y-8 max-w-6xl pb-16">
      {/* Top Action Row */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 text-sm font-medium transition min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleTogglePin}
            className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-sm font-medium transition shadow-sm min-h-[44px] ${
              project.isPinned
                ? "bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100"
                : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Star className={`w-4 h-4 ${project.isPinned ? "fill-amber-400 text-amber-500" : "text-slate-400"}`} />
            <span className="hidden sm:inline">{project.isPinned ? "Pinned" : "Pin"}</span>
          </button>

          <Link
            href={`/projects/${id}/edit`}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-300 text-slate-800 rounded-xl hover:bg-slate-50 transition text-sm font-medium shadow-sm min-h-[44px]"
          >
            <Edit3 className="w-4 h-4 text-slate-500" />
            <span>Edit Project</span>
          </Link>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center justify-center p-2.5 text-rose-600 hover:bg-rose-50 rounded-xl border border-transparent hover:border-rose-200 transition min-h-[44px] min-w-[44px]"
              title="Delete project"
              aria-label="Delete project"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          ) : (
            <div className="flex items-center gap-1.5 bg-rose-50 border border-rose-200 p-1 rounded-xl">
              <span className="text-xs text-rose-800 font-medium px-2">Delete?</span>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="px-3 py-1.5 bg-rose-600 text-white rounded-lg text-xs font-semibold hover:bg-rose-700 disabled:opacity-50 min-h-[36px]"
              >
                {deleting ? "Deleting..." : "Confirm"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-2.5 py-1.5 text-slate-600 text-xs hover:text-slate-900 min-h-[36px]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {actionError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Main Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {project.name}
              </h1>
              <StatusBadge status={project.status} size="lg" />
              <EnvironmentBadge environment={project.environment} />
            </div>

            {project.description && (
              <p className="text-slate-600 text-sm max-w-3xl leading-relaxed">
                {project.description}
              </p>
            )}

            {/* Frontend + Backend URLs */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-mono">
                <Globe className="w-3.5 h-3.5 text-sky-600" />
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackOpen("Live Frontend")}
                  className="hover:underline text-sky-700 font-semibold"
                >
                  {project.liveUrl}
                </a>
                <button
                  type="button"
                  onClick={() => handleCopyUrl("live", project.liveUrl)}
                  className="text-slate-400 hover:text-slate-700 p-1"
                  title="Copy Frontend URL"
                >
                  {copiedKey === "live" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              {project.backendUrl && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-900 border border-emerald-200 text-xs font-mono">
                  <Server className="w-3.5 h-3.5 text-emerald-600" />
                  <a
                    href={project.backendUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackOpen("Backend URL")}
                    className="hover:underline font-semibold"
                  >
                    {project.backendUrl}
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopyUrl("backend", project.backendUrl)}
                    className="text-emerald-600/70 hover:text-emerald-900 p-1"
                    title="Copy Backend URL"
                  >
                    {copiedKey === "backend" ? (
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="shrink-0 flex flex-col items-start md:items-end gap-2">
            <HealthCheckButton
              projectId={id}
              projectName={project.name}
              isInactive={project.status === "Inactive"}
              onCheckCompleted={handleHealthCheckCompleted}
            />
            <span className="text-[11px] text-slate-400">
              Updated: {new Date(project.updatedAt).toLocaleString()}
            </span>
          </div>
        </div>

        {/* Quick-Open Buttons */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-3">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackOpen("Live Frontend")}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-sky-600 text-white rounded-xl text-sm font-semibold hover:bg-sky-700 transition shadow-sm min-h-[44px]"
            >
              <Globe className="w-4 h-4" />
              <span>Open Frontend</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}

          {project.backendUrl && (
            <a
              href={project.backendUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackOpen("Backend URL")}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 transition shadow-sm min-h-[44px]"
            >
              <Server className="w-4 h-4" />
              <span>Open Backend</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}

          {project.platformDashboardUrl && (
            <a
              href={project.platformDashboardUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackOpen("Hosting Dashboard")}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:bg-slate-800 transition min-h-[44px]"
            >
              <Server className="w-4 h-4 text-slate-400" />
              <span>Open {project.platform}</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </a>
          )}

          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackOpen("Repository")}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-300 text-slate-800 rounded-xl text-sm font-semibold hover:bg-slate-50 transition shadow-sm min-h-[44px]"
            >
              <FileCode className="w-4 h-4 text-slate-500" />
              <span>Open Repository</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </a>
          )}

          {project.adminUrl && (
            <a
              href={project.adminUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackOpen("Admin Panel")}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-xl text-sm font-semibold hover:bg-indigo-100 transition min-h-[44px]"
            >
              <Lock className="w-4 h-4" />
              <span>Open Admin Panel</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* Main Pages Quick Launcher */}
      {project.mainPages && project.mainPages.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
            Main Pages ({project.mainPages.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {project.mainPages.map((page: any, idx: number) => (
              <a
                key={`${page.label}-${idx}`}
                href={page.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackOpen(page.label)}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 transition group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Link2 className="w-4 h-4 text-sky-600 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 group-hover:text-sky-700 truncate">
                      {page.label}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 truncate">
                      {page.url}
                    </div>
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-600 shrink-0" />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("details")}
          className={`pb-3 px-4 text-sm font-bold border-b-2 transition min-h-[44px] flex items-center gap-2 ${
            activeTab === "details"
              ? "border-sky-600 text-sky-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Tech Stack &amp; README</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("activity")}
          className={`pb-3 px-4 text-sm font-bold border-b-2 transition min-h-[44px] flex items-center gap-2 ${
            activeTab === "activity"
              ? "border-sky-600 text-sky-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <History className="w-4 h-4" />
          <span>Activity ({project.activityLogs?.length || 0})</span>
        </button>
      </div>

      {/* Tab 1: Tech Stack, README, Tags, Specs */}
      {activeTab === "details" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Custom Tech Stack Groups */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                Tech Stack
              </h2>
              {!project.techGroups || project.techGroups.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No custom tech stack added yet.</p>
              ) : (
                <div className="space-y-3">
                  {project.techGroups.map((group: any, idx: number) => (
                    <div
                      key={`${group.key}-${idx}`}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                    >
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        {group.key}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(group.items || []).map((item: string, itemIdx: number) => (
                          <span
                            key={`${item}-${itemIdx}`}
                            className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-white text-slate-800 border border-slate-200 shadow-sm"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Editable README */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                  README &amp; Documentation
                </h2>
                {!isEditingReadme ? (
                  <button
                    type="button"
                    onClick={() => setIsEditingReadme(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:text-sky-800 transition min-h-[36px]"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit README</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setReadmeDraft(project.readme || "");
                        setIsEditingReadme(false);
                      }}
                      className="px-3 py-1 text-xs text-slate-500 hover:text-slate-800 min-h-[36px]"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveReadme}
                      disabled={savingReadme}
                      className="px-3 py-1 bg-sky-600 text-white rounded-lg text-xs font-semibold hover:bg-sky-700 disabled:opacity-50 min-h-[36px]"
                    >
                      {savingReadme ? "Saving..." : "Save"}
                    </button>
                  </div>
                )}
              </div>

              {isEditingReadme ? (
                <div className="space-y-3">
                  <textarea
                    rows={7}
                    value={readmeDraft}
                    onChange={(e) => setReadmeDraft(e.target.value)}
                    placeholder="Write project setup steps, endpoints, or notes..."
                    className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white resize-y"
                  />
                  <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs">
                    <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      Tip: Do not save passwords, secret keys, or private API tokens in your README.
                    </span>
                  </div>
                </div>
              ) : project.readme ? (
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-xs font-mono text-slate-700 whitespace-pre-wrap leading-relaxed">
                  {project.readme}
                </div>
              ) : (
                <div className="text-xs text-slate-400 italic bg-slate-50 p-4 rounded-xl border border-dashed border-slate-200 text-center">
                  No README added yet. Click &ldquo;Edit README&rdquo; to document this project.
                </div>
              )}
            </div>

            {/* Tags */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                Tags
              </h2>
              {project.tags && project.tags.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag: any) => (
                    <span
                      key={tag.id || tag._id || tag.name}
                      className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200"
                    >
                      #{tag.name}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">No tags assigned.</p>
              )}
            </div>
          </div>

          {/* Right Column: Project Specs (No Cost) */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 border-b border-slate-100 pb-3">
                Project Info
              </h2>

              <dl className="space-y-3.5 text-xs">
                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                  <dt className="text-slate-500 font-medium">Platform</dt>
                  <dd className="font-semibold text-slate-900">{project.platform}</dd>
                </div>

                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                  <dt className="text-slate-500 font-medium">Environment</dt>
                  <dd>
                    <EnvironmentBadge environment={project.environment} />
                  </dd>
                </div>

                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                  <dt className="text-slate-500 font-medium">Region</dt>
                  <dd className="font-medium text-slate-800">
                    {project.region ? (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {project.region}
                      </span>
                    ) : (
                      <span className="text-slate-400 italic">Default</span>
                    )}
                  </dd>
                </div>

                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                  <dt className="text-slate-500 font-medium">Added On</dt>
                  <dd className="text-slate-700">
                    {new Date(project.createdAt).toLocaleDateString()}
                  </dd>
                </div>

                <div className="flex justify-between items-center py-1">
                  <dt className="text-slate-500 font-medium">Last Modified</dt>
                  <dd className="text-slate-700">
                    {new Date(project.updatedAt).toLocaleDateString()}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Activity History */}
      {activeTab === "activity" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">Project Activity History</h2>
            <p className="text-xs text-slate-500">
              Timeline of additions, opens, edits, and status checks for this project
            </p>
          </div>

          {!project.activityLogs || project.activityLogs.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-sm">
              No activity recorded yet.
            </div>
          ) : (
            <div className="relative border-l-2 border-slate-200 ml-3 space-y-6">
              {project.activityLogs.map((log: any) => {
                const meta = formatActivityAction(log.action);

                return (
                  <div key={log.id || log._id} className="relative pl-6">
                    <span
                      className={`absolute -left-[9px] top-1.5 w-4 h-4 rounded-full border-2 border-white ${meta.dotColor} shadow-sm`}
                    />
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${meta.badgeStyle}`}>
                          {meta.label}
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono">
                          {new Date(log.createdAt).toLocaleString()}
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
      )}
    </div>
  );
}

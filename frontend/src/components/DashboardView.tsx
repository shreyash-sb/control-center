"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Plus,
  ArrowUpRight,
  FolderKanban,
  AlertTriangle,
  LayoutGrid,
  List,
  Edit3,
  Eye,
  X,
  RefreshCw,
  Star,
  Copy,
  Check,
  FileCode,
  Server,
  Lock,
  Activity,
} from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import { EnvironmentBadge } from "./EnvironmentBadge";
import { fetchApi } from "@/lib/api";
import { formatRelativeTime } from "@/lib/formatters";

function flattenProjectTechs(project: any): { key: string; name: string }[] {
  const result: { key: string; name: string }[] = [];
  if (Array.isArray(project.techGroups)) {
    project.techGroups.forEach((group: any) => {
      (group.items || []).forEach((item: string) => {
        result.push({ key: group.key, name: item });
      });
    });
  }
  return result;
}

function DashboardContent() {
  const searchParams = useSearchParams();

  const [projects, setProjects] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({
    total: 0,
    active: 0,
    inactive: 0,
    needsAttention: 0,
    degraded: 0,
    down: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"table" | "grid">("grid");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [checkingId, setCheckingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [platformFilter, setPlatformFilter] = useState("ALL");
  const [envFilter, setEnvFilter] = useState("ALL");
  const [techFilter, setTechFilter] = useState("ALL");
  const [tagFilter, setTagFilter] = useState("ALL");

  useEffect(() => {
    const urlPlatform = searchParams.get("platform");
    const urlStatus = searchParams.get("status");
    const urlEnv = searchParams.get("environment");
    const urlTech = searchParams.get("tech");
    const urlTag = searchParams.get("tag");

    if (urlPlatform) setPlatformFilter(urlPlatform);
    if (urlStatus) setStatusFilter(urlStatus);
    if (urlEnv) setEnvFilter(urlEnv);
    if (urlTech) setTechFilter(urlTech);
    if (urlTag) setTagFilter(urlTag);
  }, [searchParams]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [projectsData, statsData] = await Promise.all([
        fetchApi<any[]>("/projects"),
        fetchApi<any>("/stats"),
      ]);
      setProjects(projectsData || []);
      setStats(statsData || {});
    } catch (err: any) {
      setError(err.message || "Could not load projects right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const availableTechs = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => {
      flattenProjectTechs(p).forEach((t) => set.add(t.name));
    });
    return Array.from(set).sort();
  }, [projects]);

  const availableTags = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => p.tags?.forEach((t: any) => set.add(t.name)));
    return Array.from(set).sort();
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      if (search) {
        const q = search.toLowerCase();
        const matchesName = p.name?.toLowerCase().includes(q);
        const matchesDesc = p.description?.toLowerCase().includes(q);
        const matchesUrl = p.liveUrl?.toLowerCase().includes(q);
        const matchesBackend = p.backendUrl?.toLowerCase().includes(q);
        if (!matchesName && !matchesDesc && !matchesUrl && !matchesBackend) return false;
      }

      if (statusFilter !== "ALL") {
        if (statusFilter === "ATTENTION") {
          if (p.status !== "Degraded" && p.status !== "Down") return false;
        } else if (p.status?.toLowerCase() !== statusFilter.toLowerCase()) {
          return false;
        }
      }

      if (platformFilter !== "ALL" && p.platform?.toLowerCase() !== platformFilter.toLowerCase()) return false;
      if (envFilter !== "ALL" && p.environment?.toLowerCase() !== envFilter.toLowerCase()) return false;

      if (techFilter !== "ALL") {
        const techs = flattenProjectTechs(p);
        if (!techs.some((t) => t.name.toLowerCase() === techFilter.toLowerCase())) {
          return false;
        }
      }

      if (tagFilter !== "ALL" && !p.tags?.some((t: any) => t.name.toLowerCase() === tagFilter.toLowerCase())) {
        return false;
      }

      return true;
    });
  }, [projects, search, statusFilter, platformFilter, envFilter, techFilter, tagFilter]);

  const hasActiveFilters =
    search !== "" ||
    statusFilter !== "ALL" ||
    platformFilter !== "ALL" ||
    envFilter !== "ALL" ||
    techFilter !== "ALL" ||
    tagFilter !== "ALL";

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setPlatformFilter("ALL");
    setEnvFilter("ALL");
    setTechFilter("ALL");
    setTagFilter("ALL");
  };

  const trackOpen = (projectId: string, target: string) => {
    fetchApi(`/projects/${projectId}/open`, {
      method: "POST",
      body: JSON.stringify({ target }),
    }).catch(() => {});
  };

  const handleTogglePin = async (projectId: string) => {
    try {
      const updated = await fetchApi<any>(`/projects/${projectId}/pin`, {
        method: "PATCH",
      });
      setProjects((prev) => {
        const next = prev.map((p) => ((p.id || p._id) === projectId ? updated : p));
        return next.sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)));
      });
    } catch (err: any) {
      setError(err?.message || "Could not update pin state.");
    }
  };

  const handleCopyUrl = async (projectId: string, url: string) => {
    try {
      await navigator.clipboard?.writeText(url);
      setCopiedId(projectId);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setError("Could not copy link automatically.");
    }
  };

  const handleQuickCheck = async (projectId: string) => {
    setCheckingId(projectId);
    setError(null);
    try {
      const data = await fetchApi<{ project: any }>(`/projects/${projectId}/check`, {
        method: "POST",
      });
      if (data.project) {
        setProjects((prev) =>
          prev.map((p) => ((p.id || p._id) === projectId ? data.project : p))
        );
        fetchApi<any>("/stats")
          .then((s) => setStats(s || {}))
          .catch(() => {});
      }
    } catch (err: any) {
      setError(err?.message || "Could not check project status right now.");
    } finally {
      setCheckingId(null);
    }
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
            Project Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Open, check, and organize all your deployed projects from one workspace
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadData}
            className="p-2.5 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 text-slate-700 transition min-h-[44px] min-w-[44px] flex items-center justify-center"
            title="Refresh dashboard"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-sky-600" : ""}`} />
          </button>
          <Link
            href="/projects/new"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-sky-600 text-white rounded-xl font-semibold hover:bg-sky-700 transition shadow-sm min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>Add Project</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadData}
            className="self-start sm:self-auto px-3 py-1.5 bg-amber-900 text-white rounded-lg font-semibold hover:bg-amber-800 transition"
          >
            Try Again
          </button>
        </div>
      )}

      {/* 4 Summary KPI Cards (No Cost) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total */}
        <button
          type="button"
          onClick={clearFilters}
          className={`text-left bg-white rounded-2xl border p-5 shadow-sm hover:shadow-md transition ${
            !hasActiveFilters ? "border-sky-300 ring-1 ring-sky-100" : "border-slate-200/90"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total
            </span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700">
              <FolderKanban className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-extrabold text-slate-900">{stats.total || 0}</div>
          <div className="text-xs text-slate-400 mt-1">All registered projects</div>
        </button>

        {/* Active */}
        <button
          type="button"
          onClick={() => setStatusFilter("Active")}
          className={`text-left bg-white rounded-2xl border p-5 shadow-sm hover:shadow-md transition ${
            statusFilter === "Active" ? "border-emerald-400 ring-1 ring-emerald-100" : "border-slate-200/90"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Active
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-extrabold text-emerald-700">{stats.active || 0}</div>
          <div className="text-xs text-emerald-600 mt-1">Working properly</div>
        </button>

        {/* Inactive */}
        <button
          type="button"
          onClick={() => setStatusFilter("Inactive")}
          className={`text-left bg-white rounded-2xl border p-5 shadow-sm hover:shadow-md transition ${
            statusFilter === "Inactive" ? "border-slate-400 ring-1 ring-slate-200" : "border-slate-200/90"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Inactive
            </span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
              <span className="w-3 h-3 rounded-full border-2 border-slate-400 bg-transparent" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-extrabold text-slate-700">{stats.inactive || 0}</div>
          <div className="text-xs text-slate-500 mt-1">Paused by you</div>
        </button>

        {/* Needs Attention */}
        <button
          type="button"
          onClick={() => setStatusFilter("ATTENTION")}
          className={`text-left bg-white rounded-2xl border p-5 shadow-sm hover:shadow-md transition ${
            statusFilter === "ATTENTION" ? "border-amber-400 ring-1 ring-amber-100" : "border-slate-200/90"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
              Needs Attention
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center text-amber-700">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-extrabold text-amber-700">
            {stats.needsAttention || 0}
          </div>
          <div className="text-xs text-amber-600 mt-1">In progress / slow / offline</div>
        </button>
      </div>

      {/* Filter & View Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search projects by name or URL..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition min-h-[44px]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl self-end md:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition flex items-center gap-1.5 min-h-[36px] ${
                viewMode === "grid"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
              title="Grid view"
            >
              <LayoutGrid className="w-4 h-4" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition flex items-center gap-1.5 min-h-[36px] ${
                viewMode === "table"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
              title="Table view"
            >
              <List className="w-4 h-4" />
              <span>Table</span>
            </button>
          </div>
        </div>

        {/* Filter Dropdowns */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 pt-2 border-t border-slate-100">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 min-h-[40px]"
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active</option>
              <option value="ATTENTION">Needs Attention</option>
              <option value="Degraded">Degraded</option>
              <option value="Down">Down</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
              Platform
            </label>
            <select
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 min-h-[40px]"
            >
              <option value="ALL">All Platforms</option>
              <option value="Vercel">Vercel</option>
              <option value="Netlify">Netlify</option>
              <option value="Render">Render</option>
              <option value="Railway">Railway</option>
              <option value="AWS">AWS</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
              Environment
            </label>
            <select
              value={envFilter}
              onChange={(e) => setEnvFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 min-h-[40px]"
            >
              <option value="ALL">All Environments</option>
              <option value="Production">Production</option>
              <option value="Staging">Staging</option>
              <option value="Development">Development</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
              Technology
            </label>
            <select
              value={techFilter}
              onChange={(e) => setTechFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 min-h-[40px]"
            >
              <option value="ALL">All Technologies</option>
              {availableTechs.map((tech) => (
                <option key={tech} value={tech}>
                  {tech}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
              Tag
            </label>
            <select
              value={tagFilter}
              onChange={(e) => setTagFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 min-h-[40px]"
            >
              <option value="ALL">All Tags</option>
              {availableTags.map((tag) => (
                <option key={tag} value={tag}>
                  #{tag}
                </option>
              ))}
            </select>
          </div>
        </div>

        {hasActiveFilters && projects.length > 0 && (
          <div className="flex items-center justify-between pt-2 text-xs">
            <span className="text-slate-500">
              Showing <strong className="text-slate-800">{filteredProjects.length}</strong> of{" "}
              <strong className="text-slate-800">{projects.length}</strong> projects
            </span>
            <button
              type="button"
              onClick={clearFilters}
              className="text-sky-600 hover:text-sky-800 font-semibold flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset filters</span>
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400 text-sm">
          Loading your projects...
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-sky-50 text-sky-600 mx-auto flex items-center justify-center">
            <FolderKanban className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">
              {projects.length === 0 ? "No projects added yet" : "No projects match your filters"}
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto leading-relaxed">
              {projects.length === 0
                ? "Add your first deployed project to save its frontend/backend links, main pages, custom tech stack, and README in one place."
                : "Try adjusting your search words or resetting the filters above."}
            </p>
          </div>
          {projects.length === 0 ? (
            <Link
              href="/projects/new"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-semibold shadow-sm transition min-h-[44px]"
            >
              <Plus className="w-4 h-4" />
              <span>Add Your First Project</span>
            </Link>
          ) : hasActiveFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="px-4 py-2 bg-slate-800 text-white text-xs font-medium rounded-lg hover:bg-slate-900 min-h-[44px]"
            >
              Reset filters
            </button>
          ) : null}
        </div>
      ) : viewMode === "table" ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <tr>
                  <th scope="col" className="px-5 py-4">Project</th>
                  <th scope="col" className="px-5 py-4">Status</th>
                  <th scope="col" className="px-5 py-4">Platform / Env</th>
                  <th scope="col" className="px-5 py-4">Tech Stack</th>
                  <th scope="col" className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProjects.map((project) => {
                  const id = project.id || project._id;
                  const techs = flattenProjectTechs(project);
                  return (
                    <tr key={id} className="hover:bg-slate-50/60 transition group">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5 font-bold text-slate-900 group-hover:text-sky-600 transition">
                          <button
                            type="button"
                            onClick={() => handleTogglePin(id)}
                            className={`p-1 rounded transition ${
                              project.isPinned
                                ? "text-amber-500 hover:text-amber-600"
                                : "text-slate-300 hover:text-amber-500"
                            }`}
                            title={project.isPinned ? "Unpin" : "Pin to top"}
                          >
                            <Star className={`w-4 h-4 ${project.isPinned ? "fill-amber-400" : ""}`} />
                          </button>
                          <Link href={`/projects/${id}`}>{project.name}</Link>
                        </div>
                        <div className="text-xs text-slate-500 truncate max-w-xs sm:max-w-sm mt-0.5 flex items-center gap-1.5 pl-6">
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => trackOpen(id, "Live Frontend")}
                            className="hover:underline text-slate-500 hover:text-sky-600 inline-flex items-center gap-1 truncate"
                          >
                            <span className="truncate">{project.liveUrl}</span>
                            <ArrowUpRight className="w-3 h-3 shrink-0" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopyUrl(id, project.liveUrl)}
                            className="text-slate-400 hover:text-slate-700 p-0.5 shrink-0"
                            title="Copy live URL"
                          >
                            {copiedId === id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap">
                        <StatusBadge status={project.status} />
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="flex flex-col gap-1 items-start">
                          <span className="text-xs font-semibold text-slate-800">
                            {project.platform}
                          </span>
                          <EnvironmentBadge environment={project.environment} />
                        </div>
                      </td>

                      <td className="px-5 py-4 max-w-xs">
                        {techs.length === 0 ? (
                          <span className="text-xs text-slate-400 italic">None added</span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {techs.slice(0, 4).map((t, idx) => (
                              <button
                                key={`${t.key}-${t.name}-${idx}`}
                                type="button"
                                onClick={() => setTechFilter(t.name)}
                                className="px-2 py-0.5 rounded bg-sky-50 text-sky-800 border border-sky-200 text-xs font-medium hover:bg-sky-100 transition"
                                title={t.key}
                              >
                                {t.name}
                              </button>
                            ))}
                            {techs.length > 4 && (
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-xs">
                                +{techs.length - 4}
                              </span>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => trackOpen(id, "Live Frontend")}
                            className="inline-flex items-center justify-center gap-1 px-3 py-2 bg-sky-50 text-sky-700 hover:bg-sky-100 rounded-lg text-xs font-semibold border border-sky-200 transition min-h-[44px]"
                          >
                            <span>Open</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                          <Link
                            href={`/projects/${id}`}
                            className="inline-flex items-center justify-center gap-1 px-3 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg text-xs font-semibold border border-slate-200 transition min-h-[44px]"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Details</span>
                          </Link>
                          <Link
                            href={`/projects/${id}/edit`}
                            className="inline-flex items-center justify-center p-2.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition min-h-[44px] min-w-[44px]"
                            aria-label={`Edit ${project.name}`}
                          >
                            <Edit3 className="w-4 h-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleQuickCheck(id)}
                            disabled={checkingId === id}
                            className="inline-flex items-center justify-center p-2.5 text-slate-500 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition min-h-[44px] min-w-[44px] disabled:opacity-50"
                            title="Check if site is online"
                          >
                            <Activity className={`w-4 h-4 ${checkingId === id ? "animate-pulse text-sky-600" : ""}`} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((project) => {
            const id = project.id || project._id;
            const techs = flattenProjectTechs(project);
            return (
              <div
                key={id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleTogglePin(id)}
                          className={`p-1 -ml-1 rounded transition shrink-0 ${
                            project.isPinned
                              ? "text-amber-500 hover:text-amber-600"
                              : "text-slate-300 hover:text-amber-500"
                          }`}
                          title={project.isPinned ? "Unpin" : "Pin to top"}
                        >
                          <Star className={`w-4 h-4 ${project.isPinned ? "fill-amber-400" : ""}`} />
                        </button>
                        <h3 className="font-bold text-slate-900 text-base truncate">
                          <Link href={`/projects/${id}`} className="hover:text-sky-600">
                            {project.name}
                          </Link>
                        </h3>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <EnvironmentBadge environment={project.environment} />
                        <span className="text-xs font-medium text-slate-500">
                          {project.platform}
                        </span>
                        {project.updatedAt && (
                          <span className="text-[11px] text-slate-400">
                            · {formatRelativeTime(project.updatedAt)}
                          </span>
                        )}
                      </div>
                    </div>
                    <StatusBadge status={project.status} size="sm" />
                  </div>

                  {/* Direct Live Frontend URL */}
                  <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs">
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackOpen(id, "Live Frontend")}
                      className="text-sky-700 hover:underline font-mono truncate"
                      title={project.liveUrl}
                    >
                      {project.liveUrl.replace(/^https?:\/\//, "")}
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(id, project.liveUrl)}
                      className="text-slate-400 hover:text-slate-700 p-1 shrink-0"
                      title="Copy URL"
                    >
                      {copiedId === id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  {project.description && (
                    <p className="text-xs text-slate-600 line-clamp-2">{project.description}</p>
                  )}

                  {/* Quick Links (Backend / Dashboard / Repo / Admin / Main Pages) */}
                  {(project.backendUrl ||
                    project.platformDashboardUrl ||
                    project.repoUrl ||
                    project.adminUrl ||
                    (project.mainPages && project.mainPages.length > 0)) && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {project.backendUrl && (
                        <a
                          href={project.backendUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => trackOpen(id, "Backend URL")}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-medium transition"
                        >
                          <Server className="w-3 h-3" />
                          <span>Backend</span>
                        </a>
                      )}
                      {project.platformDashboardUrl && (
                        <a
                          href={project.platformDashboardUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => trackOpen(id, "Hosting Dashboard")}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-medium transition"
                        >
                          <Server className="w-3 h-3" />
                          <span>Host</span>
                        </a>
                      )}
                      {project.repoUrl && (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => trackOpen(id, "Repository")}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-medium transition"
                        >
                          <FileCode className="w-3 h-3" />
                          <span>Repo</span>
                        </a>
                      )}
                      {project.adminUrl && (
                        <a
                          href={project.adminUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => trackOpen(id, "Admin Panel")}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-medium transition"
                        >
                          <Lock className="w-3 h-3" />
                          <span>Admin</span>
                        </a>
                      )}
                      {project.mainPages?.slice(0, 2).map((page: any, idx: number) => (
                        <a
                          key={`${page.label}-${idx}`}
                          href={page.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => trackOpen(id, page.label)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-sky-50 hover:bg-sky-100 text-sky-700 text-[11px] font-medium transition"
                        >
                          <span>{page.label}</span>
                          <ArrowUpRight className="w-2.5 h-2.5" />
                        </a>
                      ))}
                    </div>
                  )}

                  {techs.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {techs.slice(0, 4).map((t, idx) => (
                        <button
                          key={`${t.key}-${t.name}-${idx}`}
                          type="button"
                          onClick={() => setTechFilter(t.name)}
                          className="px-2 py-0.5 rounded bg-slate-100 hover:bg-sky-50 text-slate-700 hover:text-sky-800 border border-slate-200 text-[11px] font-medium transition"
                          title={`Category: ${t.key}`}
                        >
                          {t.name}
                        </button>
                      ))}
                      {techs.length > 4 && (
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 text-[11px]">
                          +{techs.length - 4}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackOpen(id, "Live Frontend")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-sky-600 text-white rounded-xl text-xs font-semibold hover:bg-sky-700 transition min-h-[44px]"
                  >
                    <span>Open</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleQuickCheck(id)}
                      disabled={checkingId === id}
                      className="inline-flex items-center justify-center p-2.5 text-slate-500 hover:text-sky-600 hover:bg-sky-50 rounded-xl transition min-h-[44px] min-w-[44px] disabled:opacity-50"
                      title="Check if site is online"
                    >
                      <Activity className={`w-4 h-4 ${checkingId === id ? "animate-pulse text-sky-600" : ""}`} />
                    </button>
                    <Link
                      href={`/projects/${id}`}
                      className="inline-flex items-center justify-center px-3 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl text-xs font-semibold transition min-h-[44px]"
                    >
                      Details
                    </Link>
                    <Link
                      href={`/projects/${id}/edit`}
                      className="inline-flex items-center justify-center p-2.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition min-h-[44px] min-w-[44px]"
                      aria-label={`Edit ${project.name}`}
                    >
                      <Edit3 className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function DashboardView() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-slate-400 text-sm">Loading dashboard...</div>}>
      <DashboardContent />
    </Suspense>
  );
}

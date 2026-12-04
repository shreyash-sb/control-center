"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Globe,
  ExternalLink,
  ShieldAlert,
  Save,
  ArrowLeft,
  MapPin,
  FileCode,
  Lock,
  Tag as TagIcon,
  X,
  Plus,
  Server,
  Layers,
  Link2,
  Trash2,
} from "lucide-react";
import { fetchApi } from "@/lib/api";

interface ProjectFormProps {
  initialData?: any;
  isEditing?: boolean;
}

interface MainPageItem {
  label: string;
  url: string;
}

interface TechGroupItem {
  key: string;
  items: string[];
}

const PLATFORMS = [
  "Vercel",
  "Netlify",
  "Render",
  "Railway",
  "AWS",
  "Other",
] as const;

const ENVIRONMENTS = [
  "Production",
  "Staging",
  "Development",
] as const;

const STATUSES = [
  "Active",
  "Inactive",
  "Degraded",
  "Down",
] as const;

function ensureHttpPrefix(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      (parsed.hostname.includes(".") || parsed.hostname === "localhost")
    );
  } catch {
    return false;
  }
}

export function ProjectForm({ initialData, isEditing = false }: ProjectFormProps) {
  const router = useRouter();

  // 1. Identity & Live Links
  const [name, setName] = useState(initialData?.name || "");
  const [liveUrl, setLiveUrl] = useState(initialData?.liveUrl || "");
  const [backendUrl, setBackendUrl] = useState(initialData?.backendUrl || "");
  const [description, setDescription] = useState(initialData?.description || "");

  // 2. Environment & Hosting
  const [environment, setEnvironment] = useState<any>(initialData?.environment || "Production");
  const [platform, setPlatform] = useState<any>(initialData?.platform || "Vercel");
  const [status, setStatus] = useState<any>(initialData?.status || "Active");
  const [region, setRegion] = useState(initialData?.region || "");
  const [platformDashboardUrl, setPlatformDashboardUrl] = useState(
    initialData?.platformDashboardUrl || ""
  );
  const [repoUrl, setRepoUrl] = useState(initialData?.repoUrl || "");
  const [adminUrl, setAdminUrl] = useState(initialData?.adminUrl || "");

  // 3. Main Pages URLs
  const [mainPages, setMainPages] = useState<MainPageItem[]>(
    Array.isArray(initialData?.mainPages)
      ? initialData.mainPages.map((p: any) => ({ label: p.label, url: p.url }))
      : []
  );
  const [newPageLabel, setNewPageLabel] = useState("");
  const [newPageUrl, setNewPageUrl] = useState("");

  // 4. Custom Key-Value Tech Stack
  const [techGroups, setTechGroups] = useState<TechGroupItem[]>(
    Array.isArray(initialData?.techGroups)
      ? initialData.techGroups.map((g: any) => ({
          key: g.key,
          items: Array.isArray(g.items) ? g.items : [],
        }))
      : []
  );
  const [newKeyName, setNewKeyName] = useState("");
  const [techInputs, setTechInputs] = useState<Record<number, string>>({});

  // 5. README & Tags
  const [readme, setReadme] = useState(initialData?.readme || "");
  const [tags, setTags] = useState<string[]>(
    initialData?.tags?.map((t: any) => t.name) || []
  );
  const [tagInput, setTagInput] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);

  // Main pages handlers
  const handleAddMainPage = (e?: React.MouseEvent | React.KeyboardEvent) => {
    e?.preventDefault();
    setGeneralError(null);
    const label = newPageLabel.trim();
    const url = ensureHttpPrefix(newPageUrl);
    if (!label) {
      setGeneralError("Please enter a page name (for example, Login or Dashboard).");
      return;
    }
    if (!url || !isValidHttpUrl(url)) {
      setGeneralError("Please enter a valid web address for the main page.");
      return;
    }
    setMainPages([...mainPages, { label, url }]);
    setNewPageLabel("");
    setNewPageUrl("");
  };

  const handleRemoveMainPage = (index: number) => {
    setMainPages(mainPages.filter((_, i) => i !== index));
  };

  // Custom Tech Group Key handlers
  const handleAddTechGroup = (e?: React.MouseEvent | React.KeyboardEvent) => {
    if (e && "key" in e && e.key !== "Enter") return;
    e?.preventDefault();
    const cleanKey = newKeyName.trim();
    if (!cleanKey) return;
    if (techGroups.some((g) => g.key.toLowerCase() === cleanKey.toLowerCase())) {
      setGeneralError(`Tech group "${cleanKey}" already exists.`);
      return;
    }
    setGeneralError(null);
    setTechGroups([...techGroups, { key: cleanKey, items: [] }]);
    setNewKeyName("");
  };

  const handleRemoveTechGroup = (index: number) => {
    setTechGroups(techGroups.filter((_, i) => i !== index));
  };

  const handleAddTechValue = (
    groupIndex: number,
    e?: React.MouseEvent | React.KeyboardEvent
  ) => {
    if (e && "key" in e && e.key !== "Enter") return;
    e?.preventDefault();
    const raw = (techInputs[groupIndex] || "").trim();
    if (!raw) return;

    setTechGroups((prev) =>
      prev.map((group, idx) => {
        if (idx !== groupIndex) return group;
        if (group.items.some((item) => item.toLowerCase() === raw.toLowerCase())) {
          return group;
        }
        return { ...group, items: [...group.items, raw] };
      })
    );
    setTechInputs((prev) => ({ ...prev, [groupIndex]: "" }));
  };

  const handleRemoveTechValue = (groupIndex: number, valueIndex: number) => {
    setTechGroups((prev) =>
      prev.map((group, idx) =>
        idx === groupIndex
          ? { ...group, items: group.items.filter((_, vIdx) => vIdx !== valueIndex) }
          : group
      )
    );
  };

  // Tag handlers
  const handleAddTag = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ("key" in e && e.key !== "Enter") return;
    e.preventDefault();
    const clean = tagInput.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    if (clean && !tags.includes(clean)) {
      setTags([...tags, clean]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);
    setSubmitting(true);

    if (!name.trim()) {
      setGeneralError("Please enter a project name.");
      setSubmitting(false);
      return;
    }

    const normalizedLiveUrl = ensureHttpPrefix(liveUrl);
    if (!normalizedLiveUrl || !isValidHttpUrl(normalizedLiveUrl)) {
      setGeneralError("Please enter a valid Live Frontend URL (e.g. https://myapp.vercel.app).");
      setSubmitting(false);
      return;
    }

    const normalizedBackendUrl = ensureHttpPrefix(backendUrl);
    if (normalizedBackendUrl && !isValidHttpUrl(normalizedBackendUrl)) {
      setGeneralError("Backend API URL must be a valid web address.");
      setSubmitting(false);
      return;
    }

    const normalizedDashboardUrl = ensureHttpPrefix(platformDashboardUrl);
    if (normalizedDashboardUrl && !isValidHttpUrl(normalizedDashboardUrl)) {
      setGeneralError("Platform Dashboard URL must be a valid web address.");
      setSubmitting(false);
      return;
    }

    const normalizedRepoUrl = ensureHttpPrefix(repoUrl);
    if (normalizedRepoUrl && !isValidHttpUrl(normalizedRepoUrl)) {
      setGeneralError("Repository URL must be a valid web address.");
      setSubmitting(false);
      return;
    }

    const normalizedAdminUrl = ensureHttpPrefix(adminUrl);
    if (normalizedAdminUrl && !isValidHttpUrl(normalizedAdminUrl)) {
      setGeneralError("Admin Panel URL must be a valid web address.");
      setSubmitting(false);
      return;
    }

    // Include any unsaved pending tech input inside a group if user forgot to press Add
    const finalizedGroups = techGroups
      .map((g, idx) => {
        const pending = (techInputs[idx] || "").trim();
        const mergedItems =
          pending && !g.items.some((item) => item.toLowerCase() === pending.toLowerCase())
            ? [...g.items, pending]
            : g.items;
        return { key: g.key.trim(), items: mergedItems };
      })
      .filter((g) => g.key.length > 0 && g.items.length > 0);

    const payload = {
      name: name.trim(),
      liveUrl: normalizedLiveUrl,
      backendUrl: normalizedBackendUrl || null,
      description: description.trim() || null,
      readme: readme || null,
      environment,
      platform,
      platformDashboardUrl: normalizedDashboardUrl || null,
      repoUrl: normalizedRepoUrl || null,
      adminUrl: normalizedAdminUrl || null,
      region: region.trim() || null,
      status,
      mainPages,
      techGroups: finalizedGroups,
      tags,
    };

    try {
      const endpoint = isEditing ? `/projects/${initialData.id || initialData._id}` : "/projects";
      const method = isEditing ? "PUT" : "POST";

      const data = await fetchApi<any>(endpoint, {
        method,
        body: JSON.stringify(payload),
      });

      router.push(`/projects/${data.id || initialData?.id || initialData?._id}`);
      router.refresh();
    } catch (err: any) {
      setGeneralError(err.message || "Could not save project. Please check your details.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl pb-12" noValidate>
      {/* Top Action Row */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 text-sm font-medium transition min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-sky-600 text-white rounded-xl font-semibold hover:bg-sky-700 transition shadow-sm disabled:opacity-50 min-h-[44px]"
        >
          <Save className="w-4 h-4" />
          <span>{submitting ? "Saving..." : isEditing ? "Save Changes" : "Save Project"}</span>
        </button>
      </div>

      {generalError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold">Please fix this before saving</h4>
            <p className="text-xs mt-0.5">{generalError}</p>
          </div>
        </div>
      )}

      {/* SECTION 1: Project Identity & Live URLs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900">1. Project Name &amp; Live Links</h2>
          <p className="text-xs text-slate-500">Main addresses for opening your frontend and backend</p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="projectName" className="block text-sm font-semibold text-slate-800">
            Project Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="projectName"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Portfolio Website, SaaS Dashboard, E-Commerce Store"
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition min-h-[44px]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label htmlFor="projectLiveUrl" className="block text-sm font-semibold text-slate-800">
              Live Frontend URL <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="projectLiveUrl"
                type="url"
                required
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
                placeholder="https://my-app.vercel.app"
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition min-h-[44px]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="projectBackendUrl" className="block text-sm font-semibold text-slate-800">
              Backend URL <span className="text-xs font-normal text-slate-400">(optional)</span>
            </label>
            <div className="relative">
              <Server className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="projectBackendUrl"
                type="url"
                value={backendUrl}
                onChange={(e) => setBackendUrl(e.target.value)}
                placeholder="https://my-api.onrender.com"
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition min-h-[44px]"
              />
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="projectDescription" className="block text-sm font-semibold text-slate-800">
            Short Description
          </label>
          <input
            id="projectDescription"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief 1-sentence summary of what this project does..."
            maxLength={300}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition min-h-[44px]"
          />
        </div>
      </div>

      {/* SECTION 2: Environment, Hosting & Other Links */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900">2. Environment &amp; Hosting Details</h2>
          <p className="text-xs text-slate-500">Where it runs and quick management links</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="projectEnvironment" className="block text-sm font-semibold text-slate-800">
              Environment
            </label>
            <select
              id="projectEnvironment"
              value={environment}
              onChange={(e) => setEnvironment(e.target.value as any)}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition min-h-[44px]"
            >
              {ENVIRONMENTS.map((env) => (
                <option key={env} value={env}>{env}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="projectPlatform" className="block text-sm font-semibold text-slate-800">
              Hosting Platform
            </label>
            <select
              id="projectPlatform"
              value={platform}
              onChange={(e) => setPlatform(e.target.value as any)}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition min-h-[44px]"
            >
              {PLATFORMS.map((plat) => (
                <option key={plat} value={plat}>{plat}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="projectStatus" className="block text-sm font-semibold text-slate-800">
              Status
            </label>
            <select
              id="projectStatus"
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition min-h-[44px]"
            >
              {STATUSES.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="projectRegion" className="block text-sm font-semibold text-slate-800">
              Region <span className="text-xs font-normal text-slate-400">(optional)</span>
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="projectRegion"
                type="text"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="e.g. Singapore"
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition min-h-[44px]"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          <div className="space-y-1.5">
            <label htmlFor="platformDashboardUrl" className="block text-sm font-semibold text-slate-800">
              Hosting Dashboard URL
            </label>
            <div className="relative">
              <ExternalLink className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="platformDashboardUrl"
                type="url"
                value={platformDashboardUrl}
                onChange={(e) => setPlatformDashboardUrl(e.target.value)}
                placeholder="https://vercel.com/..."
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition min-h-[44px]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="repoUrl" className="block text-sm font-semibold text-slate-800">
              Repository URL
            </label>
            <div className="relative">
              <FileCode className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="repoUrl"
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition min-h-[44px]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="adminUrl" className="block text-sm font-semibold text-slate-800">
              Admin Panel URL
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="adminUrl"
                type="url"
                value={adminUrl}
                onChange={(e) => setAdminUrl(e.target.value)}
                placeholder="https://myapp.com/admin"
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition min-h-[44px]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: Main Pages URLs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900">3. Main Pages URLs</h2>
          <p className="text-xs text-slate-500">
            Save direct links to important pages inside this project (e.g. Login, Dashboard, Docs)
          </p>
        </div>

        {mainPages.length > 0 && (
          <div className="space-y-2">
            {mainPages.map((page, index) => (
              <div
                key={`${page.label}-${index}`}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <Link2 className="w-4 h-4 text-sky-600 shrink-0" />
                  <span className="font-bold text-slate-800 shrink-0">{page.label}</span>
                  <span className="text-slate-400">→</span>
                  <span className="font-mono text-slate-600 truncate">{page.url}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveMainPage(index)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition"
                  aria-label={`Remove ${page.label}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-1">
          <input
            type="text"
            value={newPageLabel}
            onChange={(e) => setNewPageLabel(e.target.value)}
            placeholder="Page Name (e.g. Login Page)"
            className="sm:col-span-4 px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white min-h-[44px]"
          />
          <input
            type="url"
            value={newPageUrl}
            onChange={(e) => setNewPageUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddMainPage();
              }
            }}
            placeholder="https://my-app.vercel.app/login"
            className="sm:col-span-6 px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white min-h-[44px]"
          />
          <button
            type="button"
            onClick={() => handleAddMainPage()}
            className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>Add Page</span>
          </button>
        </div>
      </div>

      {/* SECTION 4: Custom Key-Value Tech Stack */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900">4. Tech Stack (Custom Keys &amp; Values)</h2>
          <p className="text-xs text-slate-500">
            Create your own category keys (e.g. Frontend, Backend, Database) and type the technologies inside each key
          </p>
        </div>

        {/* Add Key Input */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={newKeyName}
            onChange={(e) => setNewKeyName(e.target.value)}
            onKeyDown={handleAddTechGroup}
            placeholder="Write a key name (e.g. Frontend, Backend, Database, Auth)..."
            className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white min-h-[44px]"
          />
          <button
            type="button"
            onClick={() => handleAddTechGroup()}
            disabled={!newKeyName.trim()}
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition disabled:opacity-40 min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>Create Key</span>
          </button>
        </div>

        {techGroups.length === 0 ? (
          <div className="p-5 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center text-xs text-slate-500">
            No tech keys created yet. Type a key name above (like <strong>Frontend</strong> or <strong>Backend</strong>) and click <strong>Create Key</strong>, then add its technologies.
          </div>
        ) : (
          <div className="space-y-3">
            {techGroups.map((group, groupIdx) => (
              <div
                key={`${group.key}-${groupIdx}`}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-sky-600" />
                    <span className="text-sm font-bold text-slate-900">{group.key}</span>
                    <span className="text-[11px] text-slate-400">
                      ({group.items.length} {group.items.length === 1 ? "item" : "items"})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveTechGroup(groupIdx)}
                    className="text-xs text-rose-600 hover:text-rose-800 font-medium inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove Key</span>
                  </button>
                </div>

                {group.items.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {group.items.map((item, valIdx) => (
                      <span
                        key={`${item}-${valIdx}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white text-slate-800 border border-slate-300 shadow-sm"
                      >
                        <span>{item}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveTechValue(groupIdx, valIdx)}
                          className="text-slate-400 hover:text-rose-600"
                          aria-label={`Remove ${item}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={techInputs[groupIdx] || ""}
                    onChange={(e) =>
                      setTechInputs((prev) => ({ ...prev, [groupIdx]: e.target.value }))
                    }
                    onKeyDown={(e) => handleAddTechValue(groupIdx, e)}
                    placeholder={`Add technology under ${group.key} (press Enter)...`}
                    className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-sky-500 min-h-[40px]"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddTechValue(groupIdx)}
                    disabled={!(techInputs[groupIdx] || "").trim()}
                    className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-semibold transition disabled:opacity-40 min-h-[40px]"
                  >
                    Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 5: Project README & Tags */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900">5. Project README &amp; Tags</h2>
          <p className="text-xs text-slate-500">
            Write setup details, architecture summary, or project notes like a README
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="projectReadme" className="block text-sm font-semibold text-slate-800">
            README / Documentation
          </label>
          <textarea
            id="projectReadme"
            rows={6}
            value={readme}
            onChange={(e) => setReadme(e.target.value)}
            placeholder="## Project Overview&#10;Write how this app works, main features, deployment notes..."
            className="w-full p-3.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition resize-y font-mono text-xs leading-relaxed"
          />

          <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="font-medium">
              Tip: Do not save passwords, secret keys, or private API tokens in your README.
            </span>
          </div>
        </div>

        <div className="space-y-2.5 pt-2">
          <label htmlFor="tagInputField" className="block text-sm font-semibold text-slate-800">
            Tags
          </label>
          <div className="flex flex-wrap gap-2 items-center min-h-[44px] p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-200 text-slate-800"
              >
                <TagIcon className="w-3 h-3 text-slate-500" />
                <span>#{tag}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="hover:text-rose-600 ml-1"
                  aria-label={`Remove tag ${tag}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}

            <div className="flex items-center gap-2 flex-1 min-w-[180px]">
              <input
                id="tagInputField"
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                placeholder="Type tag and press Enter..."
                className="flex-1 bg-transparent border-none text-xs text-slate-800 focus:outline-none min-h-[32px] px-2"
              />
              <button
                type="button"
                onClick={handleAddTag}
                disabled={!tagInput.trim()}
                className="px-3 py-1.5 bg-slate-800 text-white text-xs rounded-lg hover:bg-slate-900 disabled:opacity-40 min-h-[36px]"
              >
                Add Tag
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Submit Bar */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-5 py-2.5 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-100 font-medium text-sm transition min-h-[44px]"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 px-8 py-2.5 bg-sky-600 text-white rounded-xl font-semibold hover:bg-sky-700 transition shadow-sm disabled:opacity-50 text-sm min-h-[44px]"
        >
          <Save className="w-4 h-4" />
          <span>{submitting ? "Saving..." : isEditing ? "Save Changes" : "Save Project"}</span>
        </button>
      </div>
    </form>
  );
}

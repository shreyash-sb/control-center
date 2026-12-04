"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Cloud, RefreshCw, AlertCircle, ExternalLink } from "lucide-react";
import { fetchApi } from "@/lib/api";

export default function PlatformsPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProjects = () => {
    setLoading(true);
    setError(null);
    fetchApi<any[]>("/projects")
      .then((data) => setProjects(data || []))
      .catch((err: any) => {
        setError(err?.message || "Could not load your hosting overview.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const platforms = [
    {
      name: "Vercel",
      description: "Frontend apps, Next.js sites, and serverless deployments",
      consoleUrl: "https://vercel.com/dashboard",
    },
    {
      name: "Render",
      description: "Web services, APIs, background workers, and databases",
      consoleUrl: "https://dashboard.render.com",
    },
    {
      name: "Netlify",
      description: "Static sites, SPAs, and edge functions",
      consoleUrl: "https://app.netlify.com",
    },
    {
      name: "Railway",
      description: "Full-stack containers, APIs, and managed databases",
      consoleUrl: "https://railway.app/dashboard",
    },
    {
      name: "AWS",
      description: "EC2, S3, CloudFront, Amplify, and container workloads",
      consoleUrl: "https://console.aws.amazon.com",
    },
    {
      name: "Other",
      description: "Custom VPS, self-hosted servers, or other cloud hosts",
      consoleUrl: null,
    },
  ];

  const countMap: Record<string, number> = {};
  projects.forEach((p) => {
    const plat = p.platform || "Other";
    countMap[plat] = (countMap[plat] || 0) + 1;
  });

  return (
    <div className="space-y-8 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
            Hosting Platforms
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            See where your projects are hosted and jump directly to each provider
          </p>
        </div>

        <button
          type="button"
          onClick={loadProjects}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition min-h-[44px]"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-sky-600" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {platforms.map((plat) => {
          const count = countMap[plat.name] || 0;

          return (
            <div
              key={plat.name}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                      <Cloud className="w-5 h-5 text-sky-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">{plat.name}</h3>
                      <span className="text-xs text-slate-500">
                        {loading ? "Loading..." : `${count} ${count === 1 ? "project" : "projects"}`}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {plat.description}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center gap-2">
                <Link
                  href={`/?platform=${encodeURIComponent(plat.name)}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition min-h-[44px]"
                >
                  <span>View Projects ({count})</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
                {plat.consoleUrl && (
                  <a
                    href={plat.consoleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center p-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl transition min-h-[44px] min-w-[44px]"
                    title={`Open ${plat.name} dashboard`}
                    aria-label={`Open ${plat.name} dashboard`}
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

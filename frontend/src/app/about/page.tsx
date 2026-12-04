"use client";

import React from "react";
import Link from "next/link";
import { Server, Globe, Layers, Activity, ShieldCheck, ArrowRight } from "lucide-react";

export default function AboutPage() {
  const highlights = [
    {
      icon: Globe,
      title: "One-Click Access",
      description:
        "Save live frontend links, backend APIs, main page shortcuts, hosting dashboards, and repositories in one workspace.",
    },
    {
      icon: Layers,
      title: "Custom Tech Stack & README",
      description:
        "Organize each project's stack under your own custom categories (Frontend, Backend, Database, etc.) with built-in README notes.",
    },
    {
      icon: Activity,
      title: "Live Health & Smart Activity",
      description:
        "Check if your deployed sites are online in one click and review every created, opened, updated, healthy, or deleted event.",
    },
    {
      icon: ShieldCheck,
      title: "Private Workspace",
      description:
        "Every account gets its own isolated list of projects and activity history with safe web-link validation.",
    },
  ];

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-10 shadow-lg space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-300 text-xs font-semibold">
          <Server className="w-3.5 h-3.5" />
          <span>Personal Deployment Hub</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
          About Project Control Center
        </h1>
        <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
          Project Control Center brings all of your deployed web apps, APIs, key page links,
          repositories, and technical READMEs into one clean dashboard — so you can find and open
          any project in seconds without hunting through bookmarks or hosting tabs.
        </p>
        <div className="pt-2">
          <Link
            href="/projects/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-semibold transition min-h-[44px]"
          >
            <span>Add a Project</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {highlights.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-2.5"
            >
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="text-base font-bold text-slate-900">{item.title}</h2>
              <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

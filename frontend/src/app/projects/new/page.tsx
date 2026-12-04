"use client";

import React from "react";
import { ProjectForm } from "@/components/ProjectForm";

export default function NewProjectPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-slate-900">
          Register New Project
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Save a deployed app link, hosting dashboard, repository, and tech stack for quick access
        </p>
      </div>

      <ProjectForm />
    </div>
  );
}


"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ProjectForm } from "@/components/ProjectForm";
import { fetchApi } from "@/lib/api";

export default function EditProjectPage() {
  const params = useParams();
  const id = params?.id as string;
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchApi<any>(`/projects/${id}`)
      .then((data) => {
        setProject(data);
      })
      .catch((err) => {
        setError(err.message || "Failed to load project for editing.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400 text-sm">
        Loading project editor...
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="p-8 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-sm">
        {error || "Project not found"}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-slate-900">
          Edit {project.name}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Update links, main pages, custom tech stack, environment, or README
        </p>
      </div>

      <ProjectForm initialData={project} isEditing={true} />
    </div>
  );
}


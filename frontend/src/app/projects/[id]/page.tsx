"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ProjectDetailView } from "@/components/ProjectDetailView";
import { fetchApi } from "@/lib/api";

export default function ProjectDetailPage() {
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
        setError(err.message || "Failed to load project details.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400 text-sm">
        Loading project details...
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

  return <ProjectDetailView initialProject={project} />;
}


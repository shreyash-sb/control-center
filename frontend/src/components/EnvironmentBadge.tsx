import React from "react";

export function EnvironmentBadge({ environment }: { environment: string }) {
  const env = environment?.toLowerCase() || "production";

  let styles = "bg-blue-50 text-blue-700 border-blue-200";
  if (env.includes("stage") || env.includes("staging")) {
    styles = "bg-purple-50 text-purple-700 border-purple-200";
  } else if (env.includes("dev") || env.includes("development")) {
    styles = "bg-slate-100 text-slate-700 border-slate-200";
  }

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${styles}`}
    >
      {environment}
    </span>
  );
}


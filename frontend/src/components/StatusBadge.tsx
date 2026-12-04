import React from "react";

interface StatusBadgeProps {
  status: string;
  size?: "sm" | "md" | "lg";
}

export function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  const normalized = status?.toUpperCase() || "UNKNOWN";

  let bgClass = "bg-slate-100 text-slate-800 border-slate-300";
  let shapeIcon = null;
  let label = status || "Unknown";

  switch (normalized) {
    case "ACTIVE":
      bgClass = "bg-emerald-50 text-emerald-800 border-emerald-300";
      shapeIcon = (
        <span
          className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-600 shadow-sm mr-1.5"
          aria-hidden="true"
          title="Active - Solid Circle"
        />
      );
      label = "Active";
      break;

    case "INACTIVE":
      bgClass = "bg-slate-100 text-slate-700 border-slate-300";
      shapeIcon = (
        <span
          className="inline-block w-2.5 h-2.5 rounded-full border-2 border-slate-500 bg-transparent mr-1.5"
          aria-hidden="true"
          title="Inactive - Hollow Ring"
        />
      );
      label = "Inactive";
      break;

    case "DEGRADED":
      bgClass = "bg-amber-50 text-amber-900 border-amber-300";
      shapeIcon = (
        <span
          className="inline-block mr-1.5 text-[10px] font-bold text-amber-600"
          aria-hidden="true"
          title="Degraded - Triangle"
        >
          ▲
        </span>
      );
      label = "Degraded";
      break;

    case "DOWN":
      bgClass = "bg-rose-50 text-rose-900 border-rose-300";
      shapeIcon = (
        <span
          className="inline-block w-2.5 h-2.5 rounded-none bg-rose-600 mr-1.5"
          aria-hidden="true"
          title="Down - Solid Square"
        />
      );
      label = "Down";
      break;

    default:
      shapeIcon = (
        <span className="inline-block w-2 h-2 rounded-full bg-slate-400 mr-1.5" />
      );
      label = status;
  }

  const sizeClasses = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-2.5 py-1 text-xs sm:text-sm",
    lg: "px-3 py-1.5 text-sm font-medium",
  };

  return (
    <span
      className={`inline-flex items-center font-medium border rounded-full ${bgClass} ${sizeClasses[size]}`}
    >
      {shapeIcon}
      <span>{label}</span>
    </span>
  );
}


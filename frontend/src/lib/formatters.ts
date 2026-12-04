export function formatActivityAction(action: string): {
  label: string;
  dotColor: string;
  badgeStyle: string;
} {
  switch (action) {
    case "PROJECT_CREATED":
      return {
        label: "Created",
        dotColor: "bg-indigo-500",
        badgeStyle: "bg-indigo-50 text-indigo-700 border-indigo-200",
      };
    case "PROJECT_OPENED":
      return {
        label: "Opened",
        dotColor: "bg-sky-500",
        badgeStyle: "bg-sky-50 text-sky-700 border-sky-200",
      };
    case "SITE_HEALTHY":
    case "HEALTH_CHECK":
      return {
        label: "Works Correctly",
        dotColor: "bg-emerald-500",
        badgeStyle: "bg-emerald-50 text-emerald-700 border-emerald-200",
      };
    case "SITE_ERROR":
      return {
        label: "Error",
        dotColor: "bg-rose-500",
        badgeStyle: "bg-rose-50 text-rose-700 border-rose-200",
      };
    case "PROJECT_DELETED":
      return {
        label: "Deleted",
        dotColor: "bg-rose-600",
        badgeStyle: "bg-rose-50 text-rose-800 border-rose-200",
      };
    case "STATUS_CHANGE":
      return {
        label: "Status Changed",
        dotColor: "bg-amber-500",
        badgeStyle: "bg-amber-50 text-amber-800 border-amber-200",
      };
    case "NOTES_UPDATED":
      return {
        label: "README Saved",
        dotColor: "bg-purple-500",
        badgeStyle: "bg-purple-50 text-purple-700 border-purple-200",
      };
    case "PROJECT_UPDATED":
    default:
      return {
        label: "Updated",
        dotColor: "bg-slate-500",
        badgeStyle: "bg-slate-100 text-slate-700 border-slate-200",
      };
  }
}

export function formatRelativeTime(dateInput: string | Date): string {
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "";
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return date.toLocaleDateString();
}

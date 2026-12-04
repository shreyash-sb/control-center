import { PlatformAdapter } from "./types";
import { vercelAdapter } from "./vercel";
import { renderAdapter } from "./render";
import { netlifyAdapter } from "./netlify";
import { railwayAdapter } from "./railway";
import { awsAdapter } from "./aws";

export * from "./types";
export * from "./vercel";
export * from "./render";
export * from "./netlify";
export * from "./railway";
export * from "./aws";

const adapters: Record<string, PlatformAdapter> = {
  vercel: vercelAdapter,
  render: renderAdapter,
  netlify: netlifyAdapter,
  railway: railwayAdapter,
  aws: awsAdapter,
};

export function getPlatformAdapter(platform: string): PlatformAdapter | null {
  const normalized = platform.toLowerCase();
  return adapters[normalized] ?? null;
}


import { IProject } from "../../models/Project";

export type PlatformStatus = "Active" | "Inactive" | "Degraded" | "Down" | "Unknown";

export interface PlatformAdapterResult {
  success: boolean;
  message: string;
  status?: PlatformStatus;
  data?: Record<string, unknown>;
}

export interface PlatformAdapter {
  platformName: string;
  getStatus(project: IProject): Promise<PlatformAdapterResult>;
  activate(project: IProject): Promise<PlatformAdapterResult>;
  deactivate(project: IProject): Promise<PlatformAdapterResult>;
}


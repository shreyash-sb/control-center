import { IProject } from "../../models/Project";
import { PlatformAdapter, PlatformAdapterResult } from "./types";

export class VercelAdapter implements PlatformAdapter {
  platformName = "Vercel";

  async getStatus(project: IProject): Promise<PlatformAdapterResult> {
    return {
      success: true,
      status: project.status,
      message: `Vercel adapter stub: fetched status for ${project.name}`,
    };
  }

  async activate(project: IProject): Promise<PlatformAdapterResult> {
    return {
      success: true,
      status: "Active",
      message: `Vercel adapter stub: activated deployment for ${project.name}`,
    };
  }

  async deactivate(project: IProject): Promise<PlatformAdapterResult> {
    return {
      success: true,
      status: "Inactive",
      message: `Vercel adapter stub: paused deployment for ${project.name}`,
    };
  }
}

export const vercelAdapter = new VercelAdapter();


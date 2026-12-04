import { IProject } from "../../models/Project";
import { PlatformAdapter, PlatformAdapterResult } from "./types";

export class RenderAdapter implements PlatformAdapter {
  platformName = "Render";

  async getStatus(project: IProject): Promise<PlatformAdapterResult> {
    return {
      success: true,
      status: project.status,
      message: `Render adapter stub: fetched status for ${project.name}`,
    };
  }

  async activate(project: IProject): Promise<PlatformAdapterResult> {
    return {
      success: true,
      status: "Active",
      message: `Render adapter stub: resumed service for ${project.name}`,
    };
  }

  async deactivate(project: IProject): Promise<PlatformAdapterResult> {
    return {
      success: true,
      status: "Inactive",
      message: `Render adapter stub: suspended service for ${project.name}`,
    };
  }
}

export const renderAdapter = new RenderAdapter();


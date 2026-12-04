import { IProject } from "../../models/Project";
import { PlatformAdapter, PlatformAdapterResult } from "./types";

export class RailwayAdapter implements PlatformAdapter {
  platformName = "Railway";

  async getStatus(project: IProject): Promise<PlatformAdapterResult> {
    return {
      success: true,
      status: project.status,
      message: `Railway adapter stub: fetched status for ${project.name}`,
    };
  }

  async activate(project: IProject): Promise<PlatformAdapterResult> {
    return {
      success: true,
      status: "Active",
      message: `Railway adapter stub: started environment for ${project.name}`,
    };
  }

  async deactivate(project: IProject): Promise<PlatformAdapterResult> {
    return {
      success: true,
      status: "Inactive",
      message: `Railway adapter stub: stopped environment for ${project.name}`,
    };
  }
}

export const railwayAdapter = new RailwayAdapter();


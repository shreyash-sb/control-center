import { IProject } from "../../models/Project";
import { PlatformAdapter, PlatformAdapterResult } from "./types";

export class AWSAdapter implements PlatformAdapter {
  platformName = "AWS";

  async getStatus(project: IProject): Promise<PlatformAdapterResult> {
    return {
      success: true,
      status: project.status,
      message: `AWS adapter stub: fetched status for ${project.name}`,
    };
  }

  async activate(project: IProject): Promise<PlatformAdapterResult> {
    return {
      success: true,
      status: "Active",
      message: `AWS adapter stub: scaled resources for ${project.name}`,
    };
  }

  async deactivate(project: IProject): Promise<PlatformAdapterResult> {
    return {
      success: true,
      status: "Inactive",
      message: `AWS adapter stub: paused instances for ${project.name}`,
    };
  }
}

export const awsAdapter = new AWSAdapter();


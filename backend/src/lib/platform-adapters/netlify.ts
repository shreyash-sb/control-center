import { IProject } from "../../models/Project";
import { PlatformAdapter, PlatformAdapterResult } from "./types";

export class NetlifyAdapter implements PlatformAdapter {
  platformName = "Netlify";

  async getStatus(project: IProject): Promise<PlatformAdapterResult> {
    return {
      success: true,
      status: project.status,
      message: `Netlify adapter stub: fetched status for ${project.name}`,
    };
  }

  async activate(project: IProject): Promise<PlatformAdapterResult> {
    return {
      success: true,
      status: "Active",
      message: `Netlify adapter stub: activated site for ${project.name}`,
    };
  }

  async deactivate(project: IProject): Promise<PlatformAdapterResult> {
    return {
      success: true,
      status: "Inactive",
      message: `Netlify adapter stub: locked deploys for ${project.name}`,
    };
  }
}

export const netlifyAdapter = new NetlifyAdapter();


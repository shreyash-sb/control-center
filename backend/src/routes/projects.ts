import { Router, Response } from "express";
import mongoose from "mongoose";
import { Project } from "../models/Project";
import { Tag } from "../models/Tag";
import { ActivityLog } from "../models/ActivityLog";
import { formatZodError, projectSchema, readmeSchema } from "../lib/validations";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isValidObjectId(id: string): boolean {
  return mongoose.Types.ObjectId.isValid(id);
}

async function resolveTags(tags: string[]): Promise<mongoose.Types.ObjectId[]> {
  const tagIds: mongoose.Types.ObjectId[] = [];
  for (const tagName of tags) {
    const clean = tagName.toLowerCase().replace(/[^a-z0-9_-]/g, "");
    if (clean) {
      const existingTag = await Tag.findOneAndUpdate(
        { name: clean },
        { name: clean },
        { upsert: true, new: true }
      );
      tagIds.push(existingTag._id as mongoose.Types.ObjectId);
    }
  }
  return tagIds;
}

function cleanTechGroups(groups: { key: string; items: string[] }[]) {
  return groups
    .map((g) => ({
      key: g.key.trim(),
      items: Array.from(new Set(g.items.map((i) => i.trim()).filter(Boolean))),
    }))
    .filter((g) => g.key.length > 0 && g.items.length > 0);
}

// GET all projects with search & filtering
router.get("/", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { search, status, platform, environment, tech, tag } = req.query;

    const query: Record<string, any> = { userId };

    if (search && typeof search === "string" && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      query.$or = [
        { name: regex },
        { description: regex },
        { readme: regex },
        { liveUrl: regex },
        { backendUrl: regex },
      ];
    }

    if (status && status !== "ALL" && typeof status === "string") {
      if (status.trim().toUpperCase() === "ATTENTION") {
        query.status = { $in: ["Degraded", "Down"] };
      } else {
        query.status = new RegExp(`^${escapeRegex(status.trim())}$`, "i");
      }
    }

    if (platform && platform !== "ALL" && typeof platform === "string") {
      query.platform = new RegExp(`^${escapeRegex(platform.trim())}$`, "i");
    }

    if (environment && environment !== "ALL" && typeof environment === "string") {
      query.environment = new RegExp(`^${escapeRegex(environment.trim())}$`, "i");
    }

    if (tech && tech !== "ALL" && typeof tech === "string") {
      query["techGroups.items"] = new RegExp(`^${escapeRegex(tech.trim())}$`, "i");
    }

    if (tag && tag !== "ALL" && typeof tag === "string") {
      const matchingTag = await Tag.findOne({
        name: tag.trim().toLowerCase(),
      });
      if (matchingTag) {
        query.tags = matchingTag._id;
      } else {
        return res.json([]);
      }
    }

    const projects = await Project.find(query)
      .populate("tags")
      .sort({ isPinned: -1, updatedAt: -1 });

    return res.json(projects);
  } catch (error: any) {
    console.error("Error fetching projects:", error);
    return res.status(500).json({ error: "Could not load projects right now." });
  }
});

// GET single project by ID with activity logs
router.get("/:id", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: "Project not found" });
    }

    const project = await Project.findOne({ _id: req.params.id, userId: req.user!.id }).populate("tags");
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    const activityLogs = await ActivityLog.find({ projectId: project._id, userId: req.user!.id })
      .sort({ createdAt: -1 })
      .limit(50);

    const result: any = project.toJSON();
    result.activityLogs = activityLogs;

    return res.json(result);
  } catch {
    return res.status(500).json({ error: "Could not load project details." });
  }
});

// POST create project
router.post("/", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = projectSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: formatZodError(parsed.error) });
    }

    const userId = req.user!.id;
    const data = parsed.data;
    const tagIds = await resolveTags(data.tags);
    const techGroups = cleanTechGroups(data.techGroups);

    const project = await Project.create({
      userId,
      name: data.name,
      liveUrl: data.liveUrl,
      backendUrl: data.backendUrl || null,
      description: data.description || "",
      readme: data.readme || "",
      environment: data.environment,
      platform: data.platform,
      platformDashboardUrl: data.platformDashboardUrl || null,
      repoUrl: data.repoUrl || null,
      adminUrl: data.adminUrl || null,
      region: data.region || null,
      status: data.status,
      isPinned: data.isPinned ?? false,
      mainPages: data.mainPages,
      techGroups,
      tags: tagIds,
    });

    await ActivityLog.create({
      userId,
      projectId: project._id,
      projectName: project.name,
      action: "PROJECT_CREATED",
      status: "success",
      details: `Created "${data.name}" (${data.environment} on ${data.platform}).`,
    });

    const populated = await Project.findById(project._id).populate("tags");
    return res.status(201).json(populated);
  } catch (error: any) {
    console.error("Create project error:", error);
    return res.status(500).json({ error: "Could not save project. Please try again." });
  }
});

// PUT update project
router.put("/:id", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: "Project not found" });
    }

    const userId = req.user!.id;
    const existing = await Project.findOne({ _id: req.params.id, userId });
    if (!existing) {
      return res.status(404).json({ error: "Project not found" });
    }

    const parsed = projectSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: formatZodError(parsed.error) });
    }

    const data = parsed.data;
    const previousStatus = existing.status;

    const changes: string[] = [];
    if (existing.name !== data.name) changes.push(`renamed to "${data.name}"`);
    if (previousStatus !== data.status) changes.push(`status ${previousStatus} → ${data.status}`);
    if (existing.environment !== data.environment) changes.push(`environment → ${data.environment}`);
    if (existing.platform !== data.platform) changes.push(`platform → ${data.platform}`);
    if (existing.liveUrl !== data.liveUrl) changes.push(`updated live URL`);

    const tagIds = await resolveTags(data.tags);
    const techGroups = cleanTechGroups(data.techGroups);

    existing.name = data.name;
    existing.liveUrl = data.liveUrl;
    existing.backendUrl = data.backendUrl || undefined;
    existing.description = data.description || "";
    existing.readme = data.readme || "";
    existing.environment = data.environment;
    existing.platform = data.platform;
    existing.platformDashboardUrl = data.platformDashboardUrl || undefined;
    existing.repoUrl = data.repoUrl || undefined;
    existing.adminUrl = data.adminUrl || undefined;
    existing.region = data.region || undefined;
    existing.status = data.status;
    existing.mainPages = data.mainPages;
    existing.techGroups = techGroups;
    existing.tags = tagIds;

    await existing.save();

    const changeSummary = changes.length > 0 ? changes.join(", ") : "project details updated";
    const action = previousStatus !== data.status ? "STATUS_CHANGE" : "PROJECT_UPDATED";

    await ActivityLog.create({
      userId,
      projectId: existing._id,
      projectName: existing.name,
      action,
      status: "info",
      details: `Updated "${data.name}": ${changeSummary}.`,
    });

    const populated = await Project.findById(existing._id).populate("tags");
    const logs = await ActivityLog.find({ projectId: existing._id, userId })
      .sort({ createdAt: -1 })
      .limit(50);

    const result: any = populated?.toJSON() || {};
    result.activityLogs = logs;

    return res.json(result);
  } catch (error: any) {
    console.error("Update project error:", error);
    return res.status(500).json({ error: "Could not update project." });
  }
});

// DELETE project (preserves PROJECT_DELETED entry in global activity log)
router.delete("/:id", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: "Project not found" });
    }

    const userId = req.user!.id;
    const project = await Project.findOneAndDelete({ _id: req.params.id, userId });
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    await ActivityLog.updateMany(
      { projectId: project._id, userId },
      { $set: { projectId: null, projectName: project.name } }
    );

    await ActivityLog.create({
      userId,
      projectId: null,
      projectName: project.name,
      action: "PROJECT_DELETED",
      status: "warning",
      details: `Deleted project "${project.name}" (${project.liveUrl}).`,
    });

    return res.json({ message: "Project deleted successfully" });
  } catch {
    return res.status(500).json({ error: "Could not delete project." });
  }
});

// POST record quick-open activity
router.post("/:id/open", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: "Project not found" });
    }

    const userId = req.user!.id;
    const project = await Project.findOne({ _id: req.params.id, userId });
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    const targetLabel =
      typeof req.body?.target === "string" && req.body.target.trim()
        ? req.body.target.trim()
        : "Live Frontend";

    const log = await ActivityLog.create({
      userId,
      projectId: project._id,
      projectName: project.name,
      action: "PROJECT_OPENED",
      status: "info",
      details: `Opened ${targetLabel} for "${project.name}".`,
    });

    return res.status(201).json(log);
  } catch {
    return res.status(500).json({ error: "Could not record open event." });
  }
});

// POST Health check probe
router.post("/:id/check", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: "Project not found" });
    }

    const userId = req.user!.id;
    const project = await Project.findOne({ _id: req.params.id, userId });
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    const liveUrl = project.liveUrl;
    let computedStatus: "Active" | "Degraded" | "Down" = "Down";
    let statusCode: number | null = null;
    let responseTime = 0;
    let probeDetails = "";
    const isManualInactive = project.status === "Inactive";

    const startTime = Date.now();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(liveUrl, {
        method: "GET",
        headers: {
          "User-Agent": "ProjectControlCenter-HealthCheck/1.0",
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        },
        signal: controller.signal,
        redirect: "follow",
      });

      clearTimeout(timeoutId);
      responseTime = Date.now() - startTime;
      statusCode = response.status;

      if (statusCode >= 200 && statusCode <= 399) {
        if (responseTime > 3000) {
          computedStatus = "Degraded";
          probeDetails = `Site responded slowly (${responseTime}ms).`;
        } else {
          computedStatus = "Active";
          probeDetails = `Site works correctly and responded in ${responseTime}ms.`;
        }
      } else if (statusCode >= 400 && statusCode <= 499) {
        computedStatus = "Degraded";
        probeDetails = `Site returned warning status ${statusCode} in ${responseTime}ms.`;
      } else {
        computedStatus = "Down";
        probeDetails = `Site returned server error (${statusCode}) in ${responseTime}ms.`;
      }
    } catch (err: any) {
      responseTime = Date.now() - startTime;
      computedStatus = "Down";
      const isTimeout = err.name === "AbortError" || responseTime >= 10000;
      probeDetails = isTimeout
        ? `Site timed out after ${Math.round(responseTime / 1000)}s.`
        : `Error reaching site. Please verify the web address is online.`;
    }

    let finalStatus = project.status;
    let logMessage = "";
    const action = computedStatus === "Active" ? "SITE_HEALTHY" : "SITE_ERROR";
    const logStatus = computedStatus === "Active" ? "success" : "error";

    if (isManualInactive) {
      logMessage = `${probeDetails} Status kept as Inactive (paused by you).`;
      await ActivityLog.create({
        userId,
        projectId: project._id,
        projectName: project.name,
        action,
        status: logStatus,
        details: logMessage,
      });
    } else {
      finalStatus = computedStatus;
      project.status = finalStatus;
      await project.save();

      logMessage = `${probeDetails} Status: ${finalStatus}.`;
      await ActivityLog.create({
        userId,
        projectId: project._id,
        projectName: project.name,
        action,
        status: logStatus,
        details: logMessage,
      });
    }

    const updated = await Project.findById(project._id).populate("tags");
    const logs = await ActivityLog.find({ projectId: project._id, userId })
      .sort({ createdAt: -1 })
      .limit(50);

    const result: any = updated?.toJSON() || {};
    result.activityLogs = logs;

    return res.json({
      project: result,
      result: {
        status: finalStatus,
        computedStatus,
        statusCode,
        responseTime,
        message: logMessage,
        wasManuallyInactive: isManualInactive,
      },
    });
  } catch (error: any) {
    console.error("Health check error:", error);
    return res.status(500).json({ error: "Could not check project status right now." });
  }
});

// PATCH toggle pin
router.patch("/:id/pin", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: "Project not found" });
    }

    const project = await Project.findOne({ _id: req.params.id, userId: req.user!.id });
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }
    project.isPinned = !project.isPinned;
    await project.save();

    const populated = await Project.findById(project._id).populate("tags");
    return res.json(populated);
  } catch {
    return res.status(500).json({ error: "Could not update pin status." });
  }
});

// PATCH inline readme
router.patch("/:id/readme", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: "Project not found" });
    }

    const parsed = readmeSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: formatZodError(parsed.error) });
    }

    const userId = req.user!.id;
    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, userId },
      { readme: parsed.data.readme || "" },
      { new: true }
    ).populate("tags");

    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    await ActivityLog.create({
      userId,
      projectId: project._id,
      projectName: project.name,
      action: "NOTES_UPDATED",
      status: "info",
      details: `Updated README & notes for "${project.name}".`,
    });

    const logs = await ActivityLog.find({ projectId: project._id, userId })
      .sort({ createdAt: -1 })
      .limit(50);

    const result: any = project.toJSON();
    result.activityLogs = logs;

    return res.json(result);
  } catch {
    return res.status(500).json({ error: "Could not update README." });
  }
});

export default router;

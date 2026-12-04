import { Router, Response } from "express";
import { ActivityLog } from "../models/ActivityLog";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();

router.get("/", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const limit = parseInt((req.query.limit as string) || "100", 10);
    const actionFilter = typeof req.query.action === "string" ? req.query.action.trim() : "";

    const query: Record<string, any> = { userId };
    if (actionFilter && actionFilter !== "ALL") {
      if (actionFilter === "ERRORS") {
        query.$or = [{ status: "error" }, { action: "SITE_ERROR" }];
      } else if (actionFilter === "WORKING") {
        query.$or = [{ action: "SITE_HEALTHY" }, { status: "success" }];
      } else {
        query.action = actionFilter;
      }
    }

    const logs = await ActivityLog.find(query)
      .populate("projectId", "name platform environment")
      .sort({ createdAt: -1 })
      .limit(Math.min(limit, 200));

    const formatted = logs.map((log) => {
      const json: any = log.toJSON();
      json.project = json.projectId || (json.projectName ? { name: json.projectName } : null);
      return json;
    });

    return res.json(formatted);
  } catch (error: any) {
    return res.status(500).json({ error: "Could not load activity history." });
  }
});

export default router;

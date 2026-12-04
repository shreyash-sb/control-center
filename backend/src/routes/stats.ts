import { Router, Response } from "express";
import { Project } from "../models/Project";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();

router.get("/", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;

    const [total, active, inactive, degraded, down] = await Promise.all([
      Project.countDocuments({ userId }),
      Project.countDocuments({ userId, status: "Active" }),
      Project.countDocuments({ userId, status: "Inactive" }),
      Project.countDocuments({ userId, status: "Degraded" }),
      Project.countDocuments({ userId, status: "Down" }),
    ]);

    const needsAttention = degraded + down;

    return res.json({
      total,
      active,
      inactive,
      degraded,
      down,
      needsAttention,
    });
  } catch (error: any) {
    return res.status(500).json({ error: "Failed to fetch stats", message: error.message });
  }
});

export default router;

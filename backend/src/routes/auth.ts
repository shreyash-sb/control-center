import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/User";
import { Project } from "../models/Project";
import { ActivityLog } from "../models/ActivityLog";
import { formatZodError, loginSchema, updateProfileSchema } from "../lib/validations";
import { requireAuth, AuthRequest, signAuthToken } from "../middleware/auth";

const router = Router();

router.get("/setup-status", async (_req: Request, res: Response) => {
  try {
    const userCount = await User.countDocuments();
    return res.json({ needsSetup: userCount === 0 });
  } catch {
    return res.status(500).json({ error: "Could not check account setup status." });
  }
});

router.post("/register", async (req: Request, res: Response) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: formatZodError(parsed.error) });
    }

    const { email, password } = parsed.data;
    const existing = await User.findOne({ email: email.toLowerCase() });

    if (existing) {
      return res.status(400).json({ error: "An account with this email already exists." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      email: email.toLowerCase(),
      name:
        typeof req.body.name === "string" && req.body.name.trim()
          ? req.body.name.trim()
          : "Owner",
      passwordHash,
    });

    const token = signAuthToken({ id: user._id, email: user.email, name: user.name });

    return res.status(201).json({
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
      },
    });
  } catch (error: any) {
    console.error("Register error:", error);
    return res.status(500).json({ error: "Could not create your account. Please try again." });
  }
});

router.post("/login", async (req: Request, res: Response) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: formatZodError(parsed.error) });
    }

    const { email, password } = parsed.data;
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(401).json({ error: "Incorrect email or password." });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: "Incorrect email or password." });
    }

    const token = signAuthToken({ id: user._id, email: user.email, name: user.name });

    return res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
      },
    });
  } catch (error: any) {
    console.error("Login error:", error);
    return res.status(500).json({ error: "Could not sign in right now. Please try again." });
  }
});

router.get("/me", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user?.id).select("-passwordHash");
    if (!user) {
      return res.status(404).json({ error: "Account not found." });
    }
    return res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    });
  } catch {
    return res.status(500).json({ error: "Could not load your account details." });
  }
});

router.patch("/me", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: formatZodError(parsed.error) });
    }

    const { name, email, newPassword } = parsed.data;
    const normalizedEmail = email.toLowerCase();

    const duplicate = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: req.user!.id },
    });
    if (duplicate) {
      return res.status(400).json({ error: "Another account already uses that email address." });
    }

    const user = await User.findById(req.user!.id);
    if (!user) {
      return res.status(404).json({ error: "Account not found." });
    }

    user.name = name;
    user.email = normalizedEmail;
    if (newPassword && newPassword.trim()) {
      user.passwordHash = await bcrypt.hash(newPassword, 10);
    }

    await user.save();

    const token = signAuthToken({ id: user._id, email: user.email, name: user.name });

    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error: any) {
    console.error("Update profile error:", error);
    return res.status(500).json({ error: "Could not save your account changes." });
  }
});

router.delete("/me", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "Account not found." });
    }

    await Promise.all([
      Project.deleteMany({ userId }),
      ActivityLog.deleteMany({ userId }),
      User.findByIdAndDelete(userId),
    ]);

    return res.json({ message: "Account and all associated data have been permanently deleted." });
  } catch (error: any) {
    console.error("Delete account error:", error);
    return res.status(500).json({ error: "Could not delete your account right now." });
  }
});

export default router;

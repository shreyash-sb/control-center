import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
  };
}

let warnedMissingSecret = false;

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (!warnedMissingSecret) {
      console.warn("⚠️ JWT_SECRET is not set in environment; using development fallback secret.");
      warnedMissingSecret = true;
    }
    return "fallback-secret-for-jwt";
  }
  return secret;
}

export function signAuthToken(payload: { id: unknown; email: string; name?: string }): string {
  return jwt.sign(
    { id: String(payload.id), email: payload.email, name: payload.name },
    getJwtSecret(),
    { expiresIn: "30d" }
  );
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Please sign in to continue." });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as { id: string; email: string };
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ error: "Your session expired. Please sign in again." });
  }
}

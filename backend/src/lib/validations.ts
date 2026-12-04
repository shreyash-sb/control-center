import { z } from "zod";

function normalizeUrlInput(val: string): string {
  const trimmed = val.trim();
  if (!trimmed) return "";
  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export const urlSchema = z
  .string()
  .trim()
  .transform((val) => normalizeUrlInput(val))
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return (
          (parsed.protocol === "http:" || parsed.protocol === "https:") &&
          (parsed.hostname.includes(".") || parsed.hostname === "localhost")
        );
      } catch {
        return false;
      }
    },
    { message: "Please enter a valid web address (e.g. https://example.com)" }
  );

export const requiredUrlSchema = z
  .string()
  .trim()
  .min(1, "Live frontend link is required")
  .transform((val) => normalizeUrlInput(val))
  .refine(
    (val) => {
      try {
        const parsed = new URL(val);
        return (
          (parsed.protocol === "http:" || parsed.protocol === "https:") &&
          (parsed.hostname.includes(".") || parsed.hostname === "localhost")
        );
      } catch {
        return false;
      }
    },
    { message: "Please enter a valid website link (e.g. https://my-app.vercel.app)" }
  );

export const mainPageSchema = z.object({
  label: z.string().trim().min(1, "Page name is required").max(80),
  url: requiredUrlSchema,
});

export const techGroupSchema = z.object({
  key: z.string().trim().min(1, "Tech group key is required").max(60),
  items: z.array(z.string().trim().min(1)).default([]),
});

export const projectSchema = z.object({
  name: z.string().trim().min(1, "Project name is required").max(100, "Project name is too long"),
  liveUrl: requiredUrlSchema,
  backendUrl: urlSchema.optional().nullable(),
  description: z.string().trim().max(500).optional().nullable(),
  readme: z.string().max(25000, "README cannot exceed 25,000 characters").optional().nullable(),
  environment: z.enum(["Production", "Staging", "Development"]).default("Production"),
  platform: z.enum([
    "Vercel",
    "Netlify",
    "Render",
    "Railway",
    "AWS",
    "Other",
  ]).default("Vercel"),
  platformDashboardUrl: urlSchema.optional().nullable(),
  repoUrl: urlSchema.optional().nullable(),
  adminUrl: urlSchema.optional().nullable(),
  region: z.string().trim().max(100).optional().nullable(),
  status: z.enum(["Active", "Inactive", "Degraded", "Down"]).default("Active"),
  isPinned: z.boolean().optional().default(false),
  mainPages: z.array(mainPageSchema).default([]),
  techGroups: z.array(techGroupSchema).default([]),
  tags: z.array(z.string().trim().min(1)).default([]),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80, "Name is too long"),
  email: z.string().trim().email("Please enter a valid email address"),
  newPassword: z
    .string()
    .optional()
    .nullable()
    .refine((val) => !val || val.length >= 6, {
      message: "New password must be at least 6 characters",
    }),
});

export const readmeSchema = z.object({
  readme: z.string().max(25000, "README cannot exceed 25,000 characters").optional().nullable(),
});

export function formatZodError(error: z.ZodError): string {
  const first = error.issues[0];
  if (!first) return "Please check your inputs and try again.";
  return first.message;
}

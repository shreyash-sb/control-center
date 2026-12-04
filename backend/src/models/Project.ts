import { Schema, model, Document, Types } from "mongoose";
import { ITag } from "./Tag";

export interface IMainPage {
  label: string;
  url: string;
}

export interface ITechGroup {
  key: string;
  items: string[];
}

export interface IProject extends Document {
  userId: Types.ObjectId;
  name: string;
  liveUrl: string;
  backendUrl?: string | null;
  description?: string;
  readme?: string;
  environment: "Production" | "Staging" | "Development";
  platform: "Vercel" | "Netlify" | "Render" | "Railway" | "AWS" | "Other";
  platformDashboardUrl?: string | null;
  repoUrl?: string | null;
  adminUrl?: string | null;
  region?: string | null;
  status: "Active" | "Inactive" | "Degraded" | "Down";
  isPinned?: boolean;
  mainPages: IMainPage[];
  techGroups: ITechGroup[];
  tags: Types.ObjectId[] | ITag[];
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<IProject>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    liveUrl: {
      type: String,
      required: true,
      trim: true,
    },
    backendUrl: {
      type: String,
      trim: true,
      default: null,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    readme: {
      type: String,
      default: "",
    },
    environment: {
      type: String,
      enum: ["Production", "Staging", "Development"],
      default: "Production",
      index: true,
    },
    platform: {
      type: String,
      enum: ["Vercel", "Netlify", "Render", "Railway", "AWS", "Other"],
      default: "Vercel",
      index: true,
    },
    platformDashboardUrl: {
      type: String,
      trim: true,
      default: null,
    },
    repoUrl: {
      type: String,
      trim: true,
      default: null,
    },
    adminUrl: {
      type: String,
      trim: true,
      default: null,
    },
    region: {
      type: String,
      trim: true,
      default: null,
    },
    status: {
      type: String,
      enum: ["Active", "Inactive", "Degraded", "Down"],
      default: "Active",
      index: true,
    },
    isPinned: {
      type: Boolean,
      default: false,
      index: true,
    },
    mainPages: [
      {
        label: { type: String, required: true, trim: true },
        url: { type: String, required: true, trim: true },
      },
    ],
    techGroups: [
      {
        key: { type: String, required: true, trim: true },
        items: [{ type: String, trim: true }],
      },
    ],
    tags: [
      {
        type: Schema.Types.ObjectId,
        ref: "Tag",
      },
    ],
  },
  {
    timestamps: true,
  }
);

ProjectSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: (_, ret: any) => {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

export const Project = model<IProject>("Project", ProjectSchema);

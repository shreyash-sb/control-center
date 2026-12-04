import { Schema, model, Document, Types } from "mongoose";

export interface IActivityLog extends Document {
  userId: Types.ObjectId;
  projectId?: Types.ObjectId | null;
  projectName?: string;
  action: string;
  status?: "success" | "error" | "warning" | "info";
  details?: string;
  createdAt: Date;
}

const ActivityLogSchema = new Schema<IActivityLog>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      default: null,
      index: true,
    },
    projectName: {
      type: String,
      default: "",
      trim: true,
    },
    action: {
      type: String,
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["success", "error", "warning", "info"],
      default: "info",
    },
    details: {
      type: String,
      default: "",
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

ActivityLogSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: (_, ret: any) => {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

export const ActivityLog = model<IActivityLog>("ActivityLog", ActivityLogSchema);

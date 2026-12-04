import { Schema, model, Document } from "mongoose";

export interface IPlatformConnection extends Document {
  platform: string;
  encryptedToken: string;
  createdAt: Date;
}

const PlatformConnectionSchema = new Schema<IPlatformConnection>(
  {
    platform: {
      type: String,
      required: true,
    },
    encryptedToken: {
      type: String,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

export const PlatformConnection = model<IPlatformConnection>(
  "PlatformConnection",
  PlatformConnectionSchema
);


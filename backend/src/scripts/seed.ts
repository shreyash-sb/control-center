import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import { connectDB } from "../config/db";
import { User } from "../models/User";
import { Project } from "../models/Project";
import { ActivityLog } from "../models/ActivityLog";
import { Tag } from "../models/Tag";

async function initEmptyDatabase() {
  console.log("🔄 Connecting to MongoDB Atlas to sync schemas and reset database...");
  await connectDB();

  const db = mongoose.connection.db;
  if (db) {
    const collections = await db.listCollections().toArray();
    for (const col of collections) {
      await db.dropCollection(col.name);
      console.log(`🗑️ Dropped collection: ${col.name}`);
    }
  }

  await Promise.all([
    User.createCollection(),
    Project.createCollection(),
    ActivityLog.createCollection(),
    Tag.createCollection(),
  ]);

  await Promise.all([
    User.syncIndexes(),
    Project.syncIndexes(),
    ActivityLog.syncIndexes(),
    Tag.syncIndexes(),
  ]);

  console.log("✅ Schema collections & indexes synced. Database is completely empty and ready.");
  await mongoose.disconnect();
}

initEmptyDatabase().catch((err) => {
  console.error("❌ Database initialization failed:", err);
  process.exit(1);
});

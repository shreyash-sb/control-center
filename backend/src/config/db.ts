import mongoose from "mongoose";

function hasDatabaseInUri(uri: string): boolean {
  const withoutProtocol = uri.replace(/^mongodb(\+srv)?:\/\//, "");
  const slashIndex = withoutProtocol.indexOf("/");
  if (slashIndex === -1) return false;
  const pathPart = withoutProtocol.slice(slashIndex + 1).split("?")[0].trim();
  return pathPart.length > 0;
}

export async function connectDB(): Promise<void> {
  const uri = (process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/project_control_center").trim();
  const isAtlas = uri.includes("mongodb+srv") || uri.includes("mongodb.net");
  const options: mongoose.ConnectOptions = {
    serverSelectionTimeoutMS: 15000,
    ...(hasDatabaseInUri(uri) ? {} : { dbName: "project_control_center" }),
  };

  try {
    console.log(`Connecting to ${isAtlas ? "MongoDB Atlas Cloud" : "Local MongoDB"}...`);
    await mongoose.connect(uri, options);
    console.log(`✅ Connected successfully to MongoDB (${isAtlas ? "Atlas" : "Local"})!`);
  } catch (error: any) {
    console.error(`❌ Failed to connect to primary MongoDB URI: ${error.message}`);
    if (isAtlas && process.env.NODE_ENV !== "production") {
      console.log("Attempting fallback to local MongoDB instance (127.0.0.1:27017)...");
      try {
        await mongoose.connect("mongodb://127.0.0.1:27017/project_control_center", {
          serverSelectionTimeoutMS: 5000,
        });
        console.log("✅ Fallback connection established to local MongoDB.");
      } catch (localErr: any) {
        console.error("❌ Fallback connection also failed:", localErr.message);
        throw localErr;
      }
    } else {
      throw error;
    }
  }
}

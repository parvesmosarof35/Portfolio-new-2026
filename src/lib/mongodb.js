import dns from "node:dns";
import mongoose from "mongoose";

const cached = globalThis.__portfolioMongoose || {
  conn: null,
  promise: null,
};
globalThis.__portfolioMongoose = cached;

function getDbName(uri) {
  try {
    const cleaned = uri.replace(/^mongodb(\+srv)?:\/\//, "http://");
    const parsed = new URL(cleaned);
    const pathname = parsed.pathname.replace(/^\/+/, "");
    return pathname || process.env.MONGODB_DB_NAME || "parves-portfolio2026";
  } catch {
    return process.env.MONGODB_DB_NAME || "parves-portfolio2026";
  }
}

async function connectWithFallback(uri, dbName) {
  try {
    return await mongoose.connect(uri, {
      dbName,
      bufferCommands: false,
      serverSelectionTimeoutMS: 8000,
    });
  } catch (err) {
    // Some Windows/local DNS resolvers block SRV lookups required by mongodb+srv://
    if (err?.code === "ECONNREFUSED" && err?.syscall === "querySrv") {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
      return await mongoose.connect(uri, {
        dbName,
        bufferCommands: false,
        serverSelectionTimeoutMS: 8000,
      });
    }
    throw err;
  }
}

export async function connectDB() {
  const uri = process.env.DATABASE_URL;
  if (!uri) {
    throw new Error("DATABASE_URL environment variable is not configured.");
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    const dbName = getDbName(uri);
    cached.promise = connectWithFallback(uri, dbName)
      .then((m) => m)
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

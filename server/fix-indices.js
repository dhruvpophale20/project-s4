import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";

dotenv.config({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../server/.env") });

async function fixIndices() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB.");

    const db = mongoose.connection.db;
    const collections = await db.listCollections({ name: "classes" }).toArray();
    
    if (collections.length > 0) {
      console.log("Dropping old indices on 'classes' collection...");
      // Drop the specific problematic index
      try {
        await db.collection("classes").dropIndex("classId_1");
        console.log("Successfully dropped 'classId_1' index.");
      } catch (e) {
        console.log("'classId_1' index not found or already dropped.");
      }
    }

    console.log("Indices fixed. You can run the seed now.");
    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

fixIndices();

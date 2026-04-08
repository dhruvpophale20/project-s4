/**
 * seed/seedClasses.js
 * Run once to populate the master "classes" collection.
 * Usage: node seed/seedClasses.js
 */

import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";

// Load .env from the parent server/ directory
dotenv.config({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.env") });

import Class from "../models/Class.js";

const CLASSES = [
  { classId: "C101", block: "A" },
  { classId: "C102", block: "A" },
  { classId: "C103", block: "A" },
  { classId: "C104", block: "A" },
  { classId: "C201", block: "B" },
  { classId: "C202", block: "B" },
  { classId: "C203", block: "B" },
  { classId: "C204", block: "B" },
  { classId: "C301", block: "C" },
  { classId: "C302", block: "C" },
  { classId: "C303", block: "C" },
  { classId: "C304", block: "C" },
  { classId: "LAB1", block: "Lab" },
  { classId: "LAB2", block: "Lab" },
  { classId: "LAB3", block: "Lab" },
  { classId: "HALL1", block: null },
  { classId: "HALL2", block: null },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Upsert each class — safe to run multiple times
    const ops = CLASSES.map((cls) => ({
      updateOne: {
        filter: { classId: cls.classId },
        update: { $set: cls },
        upsert: true,
      },
    }));

    const result = await Class.bulkWrite(ops);
    console.log(`✅ Seeded ${result.upsertedCount} new | ${result.modifiedCount} updated classes`);
  } catch (err) {
    console.error("❌ Seed error:", err.message);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected");
  }
};

seed();

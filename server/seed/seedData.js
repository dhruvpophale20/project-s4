import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";
import Department from "../models/Department.js";
import Class from "../models/Class.js";

// Load .env
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const departments = [
  { name: "Computer Engineering", code: "CE" },
  { name: "Computer Science Engineering", code: "CSE" },
  { name: "Mechanical Engineering", code: "ME" },
  { name: "Electrical Engineering", code: "EE" },
  { name: "IT", code: "IT" }
];

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // 1. Seed Departments
    const deptOps = departments.map(dept => ({
      updateOne: {
        filter: { code: dept.code },
        update: { $set: dept },
        upsert: true
      }
    }));
    await Department.bulkWrite(deptOps);
    console.log("✅ Departments seeded/updated");

    // 2. Seed Classes
    // Format: {DeptCode}{1-7}
    // We'll generate a random number of classes for each department (between 3 and 7)
    const classOps = [];

    for (const dept of departments) {
      // Pick a random count of classes (say 3 to 7)
      const classCount = Math.floor(Math.random() * 5) + 3; // 3, 4, 5, 6, 7
      
      // We want distinct years for the classes in a department
      const years = Array.from({ length: 7 }, (_, i) => i + 1);
      // Shuffle years
      for (let i = years.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [years[i], years[j]] = [years[j], years[i]];
      }

      // Pick the first classCount years
      const selectedYears = years.slice(0, classCount);

      for (const year of selectedYears) {
        classOps.push({
          updateOne: {
            filter: { dept: dept.code, year: year },
            update: { $set: { dept: dept.code, year: year, block: null } },
            upsert: true
          }
        });
      }
    }

    const classResult = await Class.bulkWrite(classOps);
    console.log(`✅ Classes seeded: ${classResult.upsertedCount} new, ${classResult.modifiedCount} updated`);

  } catch (err) {
    console.error("❌ Seed error:", err);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected");
  }
};

seedData();

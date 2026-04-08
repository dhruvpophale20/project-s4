import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, ".env") });

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("MONGO_URI not found in .env");
  process.exit(1);
}

// Define a temporary schema to avoid validation errors from the updated model
const TempClassSchema = new mongoose.Schema({
  classId: String,
  dept: String,
  year: Number,
  block: String,
}, { strict: false });

const TempClass = mongoose.model("TempClass", TempClassSchema, "classes");

async function migrate() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB for migration");

    const classrooms = await TempClass.find({});
    console.log(`Found ${classrooms.length} classrooms to process`);

    let updatedCount = 0;
    let skippedCount = 0;

    for (const doc of classrooms) {
      // If dept and year already exist, skip (unless we want to force re-extraction)
      if (doc.dept && doc.year) {
        skippedCount++;
        continue;
      }

      if (doc.classId) {
        // Extract dept (first 2 letters) and year (remaining digits)
        const match = doc.classId.match(/^([A-Z]{2})(\d+)$/);
        
        if (match) {
          const dept = match[1];
          const year = parseInt(match[2], 10);

          await TempClass.updateOne(
            { _id: doc._id },
            { 
              $set: { dept, year },
              $unset: { classId: "" } 
            }
          );
          updatedCount++;
          console.log(`Migrated: ${doc.classId} -> dept: ${dept}, year: ${year}`);
        } else {
          console.warn(`Could not parse classId: ${doc.classId}`);
          skippedCount++;
        }
      } else {
        skippedCount++;
      }
    }

    console.log(`Migration complete! Updated: ${updatedCount}, Skipped: ${skippedCount}`);
    process.exit(0);
  } catch (err) {
    console.error("Migration failed:", err);
    process.exit(1);
  }
}

migrate();

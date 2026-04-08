import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";
import Department from "../models/Department.js";
import Class from "../models/Class.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const check = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const classes = await Class.find().sort({ dept: 1, year: 1 });
    console.log("Total classes found: " + classes.length);
    classes.forEach(c => {
      console.log(`- Dept: ${c.dept}, Year: ${c.year}, ID: ${c.dept}${c.year}`);
    });
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
};

check();

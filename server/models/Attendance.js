import mongoose from "mongoose";

const AttendanceSchema = new mongoose.Schema({
  eventCode: {
    type: String,
    required: true,
    unique: true, // Only one counter per event code
  },
  count: {
    type: Number,
    required: true,
    default: 0,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("Attendance", AttendanceSchema);

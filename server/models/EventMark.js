import mongoose from "mongoose";

const eventMarkSchema = new mongoose.Schema({
  eventCode: {
    type: String,
    required: true,
    uppercase: true,
    trim: true,
  },
  classId: {
    type: String,
    required: true,
    uppercase: true,
    trim: true,
  },
  status: {
    type: String,
    enum: ["completed", "not_accessible"],
    required: true,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Unique compound index — prevents duplicate (eventCode + classId) pairs
eventMarkSchema.index({ eventCode: 1, classId: 1 }, { unique: true });

const EventMark = mongoose.model("EventMark", eventMarkSchema);
export default EventMark;

import mongoose from "mongoose";

const ClassStatusSchema = new mongoose.Schema({
  eventCode: {
    type: String,
    required: true,
    uppercase: true,
  },
  classId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Class",
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
    status: {
      type: String,
      enum: ["completed", "inaccessible"],
      required: true,
    },
  },
  { timestamps: true }
);

// Unique constraint: one status per user per classroom per event
ClassStatusSchema.index({ eventCode: 1, classId: 1, userId: 1 }, { unique: true });

export default mongoose.model("ClassStatus", ClassStatusSchema);

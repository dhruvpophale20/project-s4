import mongoose from "mongoose";

const classSchema = new mongoose.Schema({
  dept: {
    type: String,
    required: true,
    trim: true,
    uppercase: true,
    match: [/^[A-Z]{2,10}$/, "Department code must be uppercase letters"],
  },
  year: {
    type: Number,
    required: true,
    min: [1, "Year must be between 1 and 7"],
    max: [7, "Year must be between 1 and 7"],
  },
  block: {
    type: String,
    trim: true,
    default: null,
  },
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual field for classId (dept + year)
classSchema.virtual("classId").get(function () {
  return this.dept + this.year;
});

// Compound unique index for dept and year
classSchema.index({ dept: 1, year: 1 }, { unique: true });
// Index for faster filtering by dept
classSchema.index({ dept: 1 });

const Class = mongoose.model("Class", classSchema);
export default Class;

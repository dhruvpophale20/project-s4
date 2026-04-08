import Classroom from "../models/Classroom.js";

// @desc    Get all classrooms
// @route   GET /api/classrooms
export const getClassrooms = async (req, res) => {
  try {
    const { departmentId } = req.query;
    const filter = departmentId ? { departmentId } : {};
    const classrooms = await Classroom.find(filter)
      .populate("departmentId")
      .sort({ name: 1 });
    res.json(classrooms);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// @desc    Create a classroom
// @route   POST /api/classrooms
export const createClassroom = async (req, res) => {
  const { name, building, capacity, departmentId } = req.body;
  if (!name || !building || !capacity || !departmentId) {
    return res.status(400).json({ error: "All fields required" });
  }

  try {
    const newClass = await Classroom.create({
      name,
      building,
      capacity,
      departmentId,
    });
    res.status(201).json(newClass);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// @desc    Update a classroom
// @route   PATCH /api/classrooms/:id
export const updateClassroom = async (req, res) => {
  try {
    const updated = await Classroom.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ error: "Classroom not found" });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// @desc    Delete a classroom
// @route   DELETE /api/classrooms/:id
export const deleteClassroom = async (req, res) => {
  try {
    const deleted = await Classroom.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Classroom not found" });
    res.json({ message: "Classroom deleted" });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

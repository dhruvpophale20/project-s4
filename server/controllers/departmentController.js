import Department from "../models/Department.js";

// @desc    Get all departments
// @route   GET /api/departments
export const getDepartments = async (req, res) => {
  try {
    const departments = await Department.find().sort({ name: 1 });
    res.json(departments);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// @desc    Create a department
// @route   POST /api/departments
export const createDepartment = async (req, res) => {
  const { name, code } = req.body;
  if (!name || !code) return res.status(400).json({ error: "All fields required" });

  try {
    const newDept = await Department.create({ name, code: code.toUpperCase() });
    res.status(201).json(newDept);
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ error: "Code already exists" });
    res.status(500).json({ error: "Server error" });
  }
};

// @desc    Delete a department
// @route   DELETE /api/departments/:id
export const deleteDepartment = async (req, res) => {
  try {
    const dept = await Department.findByIdAndDelete(req.params.id);
    if (!dept) return res.status(404).json({ error: "Department not found" });
    res.json({ message: "Department deleted" });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

import express from "express";
import {
  getClassrooms,
  createClassroom,
  deleteClassroom,
  updateClassroom,
} from "../controllers/classController.js";

const router = express.Router();

router.get("/classrooms", getClassrooms);
router.post("/classrooms", createClassroom);
router.delete("/classrooms/:id", deleteClassroom);
router.patch("/classrooms/:id", updateClassroom);

export default router;

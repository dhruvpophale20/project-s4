import express from "express";
import {
  createEvent,
  joinEvent,
  getEventStatus,
  markAttendance,
  getEventDashboard,
  updateClassStatus,
} from "../controllers/eventController.js";
import { protect as auth } from "../middleware/authMiddleware.js";

const router = express.Router();
console.log("REGISTERING EVENT ROUTES...");
router.get("/test", (req, res) => res.send("EVENT_ROUTES_OK"));
router.post("/create-event", createEvent);
router.post("/join-event", joinEvent);
router.get("/event-status", getEventStatus);
router.post("/mark-attendance", markAttendance);

// New Dashboard routes
router.get("/event-dashboard/:eventCode", auth, getEventDashboard);
router.patch("/event-class-status/:eventCode/class/:classId", auth, updateClassStatus);

export default router;

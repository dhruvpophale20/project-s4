import Event from "../models/Event.js";
import Attendance from "../models/Attendance.js";
import ClassStatus from "../models/ClassStatus.js";
import Class from "../models/Class.js";

// @desc    Create a new event
// @route   POST /api/create-event
export const createEvent = async (req, res) => {
  const { title, description, departmentId, classroomId, startTime, endTime } = req.body;

  const missingFields = [];
  if (!title) missingFields.push("title");
  if (!startTime) missingFields.push("startTime");
  if (!endTime) missingFields.push("endTime");

  if (missingFields.length > 0) {
    return res.status(400).json({ error: `Missing required fields: ${missingFields.join(", ")}` });
  }

  try {
    // Convert "ALL" or empty strings to null for the database (which expects ObjectIds)
    const finalDepartmentId = (!departmentId || departmentId === "ALL") ? null : departmentId;
    const finalClassroomId = (!classroomId || classroomId === "ALL") ? null : classroomId;

    // Generate unique 6-character event code
    let eventCode;
    let isUnique = false;
    let attempts = 0;

    while (!isUnique && attempts < 3) {
      eventCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      const existing = await Event.findOne({ eventCode });
      if (!existing) isUnique = true;
      attempts++;
    }

    if (!isUnique) return res.status(500).json({ error: "Failed to generate unique event code" });

    const newEvent = await Event.create({
      title,
      description,
      eventCode,
      departmentId: finalDepartmentId,
      classroomId: finalClassroomId,
      startTime,
      endTime,
    });

    // Initialize Attendance record for this event
    await Attendance.create({ eventCode, count: 0 });

    res.status(201).json(newEvent);
  } catch (error) {
    res.status(500).json({ error: "Server error during event creation" });
  }
};

// @desc    Join an event by code
// @route   POST /api/join-event
export const joinEvent = async (req, res) => {
  const { eventCode } = req.body;
  if (!eventCode) return res.status(400).json({ error: "Event code required" });

  try {
    const event = await Event.findOne({ eventCode: eventCode.toUpperCase() })
      .populate("departmentId")
      .populate("classroomId");

    if (!event) return res.status(404).json({ error: "Event not found" });

    // Check if event is still active
    const now = new Date();
    if (now > event.endTime) {
      return res.status(400).json({ error: "Event has already ended" });
    }

    res.json(event);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// @desc    Get attendance and event info
// @route   GET /api/event-status
export const getEventStatus = async (req, res) => {
  const { eventCode } = req.query;
  if (!eventCode) return res.status(400).json({ error: "Event code required" });

  try {
    const event = await Event.findOne({ eventCode: eventCode.toUpperCase() })
      .populate("departmentId")
      .populate("classroomId");
    if (!event) return res.status(404).json({ error: "Event not found" });

    const attendance = await Attendance.findOne({ eventCode: eventCode.toUpperCase() });
    
    res.json({ event, attendance });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// @desc    Increment Attendance Count
// @route   POST /api/mark-attendance
export const markAttendance = async (req, res) => {
  const { eventCode, action } = req.body; // action: "inc" or "dec"
  if (!eventCode) return res.status(400).json({ error: "Event code required" });

  try {
    const change = action === "dec" ? -1 : 1;
    const attendance = await Attendance.findOneAndUpdate(
      { eventCode: eventCode.toUpperCase() },
      { $inc: { count: change }, $set: { updatedAt: new Date() } },
      { new: true, upsert: true }
    );
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// @desc    Get classes and statuses for the event dashboard
// @route   GET /api/event-dashboard/:eventCode
export const getEventDashboard = async (req, res) => {
  const { eventCode } = req.params;
  const userId = req.user?.id; // Assumes authMiddleware attaches 'user' to 'req'

  try {
    const event = await Event.findOne({ eventCode: eventCode.toUpperCase() }).populate("departmentId");
    if (!event) return res.status(404).json({ error: "Event not found" });

    const filter = event.departmentId ? { dept: event.departmentId.code } : {};
    const classes = await Class.find(filter).sort({ dept: 1, year: 1 });

    // Fetch ALL statuses for this event across ALL users, latest first
    const allStatuses = await ClassStatus.find({ eventCode: eventCode.toUpperCase() })
      .populate("userId", "username")
      .sort({ updatedAt: -1 });

    // Merge status into classes: pick the latest status for each class
    const dashboardData = classes.map(cls => {
      const match = allStatuses.find(s => s.classId.toString() === cls._id.toString());
      return {
        _id: cls._id,
        dept: cls.dept,
        year: cls.year,
        classIdText: cls.dept + cls.year,
        status: match ? match.status : "pending",
        changedBy: match ? (match.userId?.username || "Unknown") : null
      };
    });

    res.json({ event, classes: dashboardData });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// @desc    Update a class status
// @route   PATCH /api/event-status/:eventCode/class/:classId
export const updateClassStatus = async (req, res) => {
  const { eventCode, classId } = req.params;
  const { status } = req.body; 
  const userId = req.user?.id;

  if (!userId) return res.status(401).json({ error: "Unauthorized. Please login again." });

  try {
    if (status === "pending") {
      await ClassStatus.findOneAndDelete({ eventCode: eventCode.toUpperCase(), classId, userId: req.user._id });
    } else {
      await ClassStatus.findOneAndUpdate(
        { eventCode: eventCode.toUpperCase(), classId, userId: req.user._id },
        { status, userId: req.user._id, classId, updatedAt: new Date() },
        { upsert: true, new: true }
      );
    }
    res.json({ message: "Status updated" });
  } catch (error) {
    res.status(500).json({ error: "Server error while updating status" });
  }
};

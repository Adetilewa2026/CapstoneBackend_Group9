import { Router } from "express";
import { attendanceReport, exportAttendanceCsv } from "../controllers/reportController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();

router.get(
  "/events/:eventId/attendance",
  requireAuth,
  requireRole("admin", "organizer"),
  attendanceReport
);
router.get(
  "/events/:eventId/attendance.csv",
  requireAuth,
  requireRole("admin", "organizer"),
  exportAttendanceCsv
);

export default router;

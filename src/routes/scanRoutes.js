import { Router } from "express";
import { verifyScan } from "../controllers/scanController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";
import { requireFields } from "../middleware/validateRequest.js";

const router = Router();

router.post(
  "/verify",
  requireAuth,
  requireRole("admin", "organizer", "scanner"),
  requireFields("eventId", "qrToken"),
  verifyScan
);

export default router;

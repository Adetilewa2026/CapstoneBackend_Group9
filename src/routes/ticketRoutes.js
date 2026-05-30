import { Router } from "express";
import {
  cancelTicket,
  createTicket,
  generateQrToken,
  listEventTickets,
  validateTicketCode
} from "../controllers/ticketController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";
import { requireFields } from "../middleware/validateRequest.js";

const router = Router();

router.get(
  "/event/:eventId",
  requireAuth,
  requireRole("admin", "organizer"),
  listEventTickets
);
router.post(
  "/",
  requireAuth,
  requireRole("admin", "organizer"),
  requireFields("eventId", "attendeeName", "attendeeEmail"),
  createTicket
);
router.post("/validate-code", requireFields("code"), validateTicketCode);
router.post(
  "/qr-token",
  requireAuth,
  requireRole("admin", "organizer"),
  requireFields("code"),
  generateQrToken
);
router.patch(
  "/:ticketId/cancel",
  requireAuth,
  requireRole("admin", "organizer"),
  cancelTicket
);

export default router;

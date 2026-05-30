import { CheckIn } from "../models/CheckIn.js";
import { Ticket } from "../models/Ticket.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { verifyQrToken } from "../utils/qrTokens.js";
import { ticketResponse } from "./ticketController.js";

export const verifyScan = asyncHandler(async (req, res) => {
  const { eventId, qrToken, scannerDevice = "" } = req.body;
  const payload = verifyQrToken(qrToken);

  if (payload.type !== "scanpass-ticket" || payload.eventId !== eventId) {
    throw new ApiError(400, "QR token does not belong to this event.");
  }

  const ticket = await Ticket.findById(payload.ticketId)
    .populate("event", "name venue startsAt endsAt")
    .populate("attendee", "fullName email phone");

  if (!ticket) {
    throw new ApiError(404, "Ticket was not found.");
  }

  verifyTicketMatchesPayload(ticket, payload);

  const existingCheckIn = await CheckIn.findOneAndUpdate(
    { ticket: ticket._id },
    { $inc: { duplicateAttempts: 1 }, $set: { lastDuplicateAt: new Date() } },
    { new: true }
  );

  if (existingCheckIn) {
    return res.status(409).json({
      valid: true,
      duplicate: true,
      message: "Ticket was already scanned.",
      checkIn: existingCheckIn,
      ticket: ticketResponse(ticket)
    });
  }

  let checkIn;
  try {
    checkIn = await CheckIn.create({
      event: ticket.event._id,
      ticket: ticket._id,
      attendee: ticket.attendee._id,
      scannedBy: req.user._id,
      scannerDevice
    });
  } catch (error) {
    if (error.code !== 11000) {
      throw error;
    }

    const duplicateCheckIn = await CheckIn.findOneAndUpdate(
      { ticket: ticket._id },
      { $inc: { duplicateAttempts: 1 }, $set: { lastDuplicateAt: new Date() } },
      { new: true }
    );

    return res.status(409).json({
      valid: true,
      duplicate: true,
      message: "Ticket was already scanned.",
      checkIn: duplicateCheckIn,
      ticket: ticketResponse(ticket)
    });
  }

  console.log(`Attendance marked for ticket ${ticket.code} by ${req.user.email}`);

  res.status(201).json({
    valid: true,
    duplicate: false,
    message: "Attendance marked.",
    checkIn,
    ticket: ticketResponse(ticket)
  });
});

function verifyTicketMatchesPayload(ticket, payload) {
  if (
    ticket.event._id.toString() !== payload.eventId ||
    ticket.attendee._id.toString() !== payload.attendeeId ||
    ticket.code !== payload.code
  ) {
    throw new ApiError(400, "QR token details do not match this ticket.");
  }

  if (ticket.status !== "issued") {
    throw new ApiError(400, "Ticket is not active.");
  }
}

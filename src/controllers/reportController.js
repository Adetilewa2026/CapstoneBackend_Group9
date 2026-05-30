import { CheckIn } from "../models/CheckIn.js";
import { Event } from "../models/Event.js";
import { Ticket } from "../models/Ticket.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const attendanceReport = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.eventId);

  if (!event) {
    throw new ApiError(404, "Event was not found.");
  }

  const [issuedTickets, checkedIn, duplicateAttempts] = await Promise.all([
    Ticket.countDocuments({ event: event._id }),
    CheckIn.countDocuments({ event: event._id }),
    CheckIn.aggregate([
      { $match: { event: event._id } },
      { $group: { _id: null, total: { $sum: "$duplicateAttempts" } } }
    ])
  ]);

  const duplicates = duplicateAttempts[0]?.total || 0;
  const attendanceRate = issuedTickets === 0 ? 0 : Math.round((checkedIn / issuedTickets) * 10000) / 100;

  res.json({
    event: {
      id: event._id,
      name: event.name,
      venue: event.venue
    },
    issuedTickets,
    checkedIn,
    notCheckedIn: issuedTickets - checkedIn,
    duplicateAttempts: duplicates,
    attendanceRate
  });
});

export const exportAttendanceCsv = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.eventId);

  if (!event) {
    throw new ApiError(404, "Event was not found.");
  }

  const checkIns = await CheckIn.find({ event: event._id })
    .populate("ticket", "code")
    .populate("attendee", "fullName email phone")
    .populate("scannedBy", "name email")
    .sort({ createdAt: 1 });

  const rows = [
    ["Ticket Code", "Attendee", "Email", "Phone", "Scanned By", "Scanner Device", "Scanned At"],
    ...checkIns.map((checkIn) => [
      checkIn.ticket.code,
      checkIn.attendee.fullName,
      checkIn.attendee.email,
      checkIn.attendee.phone,
      checkIn.scannedBy.email,
      checkIn.scannerDevice,
      checkIn.createdAt.toISOString()
    ])
  ];

  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="${event.name}-attendance.csv"`);
  res.send(rows.map((row) => row.map(csvCell).join(",")).join("\n"));
});

function csvCell(value) {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replaceAll("\"", "\"\"")}"` : text;
}

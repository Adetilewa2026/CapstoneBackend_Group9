import { Attendee } from "../models/Attendee.js";
import { Event } from "../models/Event.js";
import { Ticket } from "../models/Ticket.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createQrDataUrl, hashToken, signQrToken } from "../utils/qrTokens.js";
import { generateTicketCode } from "../utils/ticketCodes.js";

export const createTicket = asyncHandler(async (req, res) => {
  const { eventId, attendeeName, attendeeEmail, attendeePhone = "" } = req.body;
  const event = await Event.findById(eventId);

  if (!event) {
    throw new ApiError(404, "Event was not found.");
  }

  const attendee = await Attendee.create({
    fullName: attendeeName,
    email: attendeeEmail,
    phone: attendeePhone
  });

  const ticket = await Ticket.create({
    code: await uniqueTicketCode(),
    event: event._id,
    attendee: attendee._id
  });

  const populatedTicket = await populateTicket(ticket._id);
  res.status(201).json({ ticket: ticketResponse(populatedTicket) });
});

export const listEventTickets = asyncHandler(async (req, res) => {
  const tickets = await Ticket.find({ event: req.params.eventId })
    .populate("event", "name venue startsAt endsAt")
    .populate("attendee", "fullName email phone")
    .sort({ createdAt: -1 });

  res.json({ tickets: tickets.map(ticketResponse) });
});

export const validateTicketCode = asyncHandler(async (req, res) => {
  const ticket = await findIssuedTicketByCode(req.body.code);
  res.json({ valid: true, ticket: ticketResponse(ticket) });
});

export const generateQrToken = asyncHandler(async (req, res) => {
  const ticket = await findIssuedTicketByCode(req.body.code);
  const token = signQrToken({
    eventId: ticket.event._id.toString(),
    ticketId: ticket._id.toString(),
    attendeeId: ticket.attendee._id.toString(),
    code: ticket.code
  });
  const qrImageDataUrl = await createQrDataUrl(token);

  ticket.qrTokenHash = hashToken(token);
  ticket.qrTokenIssuedAt = new Date();
  await ticket.save();

  res.json({
    token,
    qrImageDataUrl,
    ticket: ticketResponse(ticket)
  });
});

export const cancelTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.ticketId)
    .populate("event", "name venue startsAt endsAt")
    .populate("attendee", "fullName email phone");

  if (!ticket) {
    throw new ApiError(404, "Ticket was not found.");
  }

  ticket.status = "cancelled";
  await ticket.save();

  res.json({ message: "Ticket cancelled.", ticket: ticketResponse(ticket) });
});

async function findIssuedTicketByCode(code) {
  const ticket = await Ticket.findOne({ code: code.toUpperCase() })
    .populate("event", "name venue startsAt endsAt")
    .populate("attendee", "fullName email phone");

  if (!ticket) {
    throw new ApiError(404, "Ticket code is invalid.");
  }

  if (ticket.status !== "issued") {
    throw new ApiError(400, "Ticket is not active.");
  }

  return ticket;
}

async function uniqueTicketCode() {
  let code = generateTicketCode();

  while (await Ticket.exists({ code })) {
    code = generateTicketCode();
  }

  return code;
}

async function populateTicket(ticketId) {
  return Ticket.findById(ticketId)
    .populate("event", "name venue startsAt endsAt")
    .populate("attendee", "fullName email phone");
}

export function ticketResponse(ticket) {
  return {
    id: ticket._id,
    code: ticket.code,
    status: ticket.status,
    event: ticket.event,
    attendee: ticket.attendee,
    createdAt: ticket.createdAt
  };
}

import { Event } from "../models/Event.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createEvent = asyncHandler(async (req, res) => {
  const { name, description = "", venue, startsAt, endsAt } = req.body;
  const startDate = new Date(startsAt);
  const endDate = new Date(endsAt);

  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    throw new ApiError(400, "startsAt and endsAt must be valid dates.");
  }

  if (endDate <= startDate) {
    throw new ApiError(400, "Event end time must be after start time.");
  }

  const event = await Event.create({
    name,
    description,
    venue,
    startsAt: startDate,
    endsAt: endDate,
    createdBy: req.user._id
  });

  res.status(201).json({ event });
});

export const listEvents = asyncHandler(async (req, res) => {
  const events = await Event.find().sort({ startsAt: 1 });
  res.json({ events });
});

export const getEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.eventId);

  if (!event) {
    throw new ApiError(404, "Event was not found.");
  }

  res.json({ event });
});

export const updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.eventId);

  if (!event) {
    throw new ApiError(404, "Event was not found.");
  }

  const updates = ["name", "description", "venue", "startsAt", "endsAt"];
  updates.forEach((field) => {
    if (req.body[field] !== undefined) {
      event[field] = field.endsWith("At") ? new Date(req.body[field]) : req.body[field];
    }
  });

  if (Number.isNaN(event.startsAt.getTime()) || Number.isNaN(event.endsAt.getTime())) {
    throw new ApiError(400, "startsAt and endsAt must be valid dates.");
  }

  if (event.endsAt <= event.startsAt) {
    throw new ApiError(400, "Event end time must be after start time.");
  }

  await event.save();
  res.json({ event });
});

export const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findByIdAndDelete(req.params.eventId);

  if (!event) {
    throw new ApiError(404, "Event was not found.");
  }

  res.json({ message: "Event deleted." });
});

import mongoose from "mongoose";

const checkInSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      index: true
    },
    ticket: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
      required: true,
      unique: true
    },
    attendee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Attendee",
      required: true
    },
    scannedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    scannerDevice: {
      type: String,
      default: "",
      trim: true
    },
    duplicateAttempts: {
      type: Number,
      default: 0
    },
    lastDuplicateAt: {
      type: Date
    }
  },
  { timestamps: true }
);

export const CheckIn = mongoose.model("CheckIn", checkInSchema);

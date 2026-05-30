import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      index: true
    },
    attendee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Attendee",
      required: true
    },
    status: {
      type: String,
      enum: ["issued", "cancelled"],
      default: "issued"
    },
    qrTokenHash: {
      type: String,
      default: ""
    },
    qrTokenIssuedAt: {
      type: Date
    }
  },
  { timestamps: true }
);

export const Ticket = mongoose.model("Ticket", ticketSchema);

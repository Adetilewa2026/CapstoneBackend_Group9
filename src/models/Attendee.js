import mongoose from "mongoose";

const attendeeSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    phone: {
      type: String,
      default: "",
      trim: true
    }
  },
  { timestamps: true }
);

export const Attendee = mongoose.model("Attendee", attendeeSchema);

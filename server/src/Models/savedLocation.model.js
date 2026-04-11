import mongoose, { model, Schema } from "mongoose";

const savedLocationSchema = new Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    label: {
      type: String,
      enum: ["Home", "Work", "Other"],
    },
    address: String,
    lat: Number,
    lng: Number,
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

export const SavedLocation = mongoose.model(
  "SavedLocation",
  savedLocationSchema,
);

import mongoose, { Schema } from "mongoose";

const paymentSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    type: {
      type: String,
      enum: ["cash", "card", "upi", "wallet"],
      required: true,
      default: "cash",
    },

    provider: {
      type: String, // visa, mastercard, gpay, phonepe
    },

    // ✅ NEVER store full card details
    last4: {
      type: String,
    },

    expiryMonth: String,
    expiryYear: String,

    upiId: String,

    isDefault: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const Payment = mongoose.model("Payment", paymentSchema);
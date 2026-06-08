import mongoose, { Schema } from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const driverSchema = new Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    phoneNumber: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
    },

    aadharNumber: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },

    /* ================= DOCUMENTS ================= */

    selfie: {
      type: String, // image URL (Cloudinary / local path)
      required: true,
    },

    aadharFrontImage: {
      type: String,
      required: true,
    },

    aadharBackImage: {
      type: String,
      required: true,
    },

    drivingLicense: {
      type: String,
      required: true,
    },

    vehicleRC: {
      type: String,
      required: true,
    },
    
    vehicleNumber: {
      type: String,
      required: true,
    },

    vehicleInsurance: {
      type: String,
      required: true,
    },

    refreshToken: {
      type: String,
    },

    /* ================= VERIFICATION ================= */

    isVerified: {
      type: Boolean,
      default: false,
    },
    driverStatus: {
      type: String,
      required: true,
      enum: ["Online", "Offline"],
      default: "Offline",
    },

    isOnRide: {
      type: Boolean,
      default: false
    },

    socketId: {
      type: String,
    },

    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },

      coordinates: {
        type: [Number],
        default: [77.0808, 28.4663],
      },
    },
  },
  { timestamps: true },
);

driverSchema.index({ location: "2dsphere" });

driverSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

driverSchema.methods.isPasswordCorrect = async function (password) {
  return await bcrypt.compare(password, this.password);
};

driverSchema.methods.generateRefreshToken = async function () {
  return jwt.sign(
    {
      _id: this._id,
      password: this.password,
      aadharNumber: this.aadharNumber,
      phoneNumber: this.phoneNumber,
    },
    process.env.DRIVER_REFRESH_TOKEN_SECRET,
    {
      expiresIn: process.env.DRIVER_REFRESH_TOKEN_EXPIRY,
    },
  );
};

driverSchema.methods.generateAccessToken = async function () {
  return jwt.sign(
    {
      _id: this._id,
    },
    process.env.DRIVER_ACCESS_TOKEN_SECRET,
    {
      expiresIn: process.env.DRIVER_ACCESS_TOKEN_EXPIRY,
    },
  );
};

export const Driver = mongoose.model("Driver", driverSchema);

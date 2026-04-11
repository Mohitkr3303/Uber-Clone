import mongoose, { Schema } from "mongoose";


const rideDetailSchema = new Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Driver",
  },

  route: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "RiderRequest",
    required: true,
  },

   fare: {
    baseFare: Number,
    distanceFare: Number,
    timeFare: Number,
    totalFare: Number,
  },

  status: {
    type: String,
    enum: [
      "searching",
      "accepted",
      "arriving",
      "on ride",
      "completed",
      "cancelled",
    ],
    default: "searching",
  },
},
{ timestamps: true });

export const RideDetails = mongoose.model("RideDetails",rideDetailSchema) 
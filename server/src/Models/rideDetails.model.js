import mongoose, { Schema } from "mongoose";


const rideDetailSchema = new Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  riderRequestId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: ""
  },
  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Driver",
    required: true,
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

  paymentStatus: {
    type: String,
    enum: [
      "Pending",
      "Success"
    ],
    default: "Pending"
  },

  status: {
    type: String,
    enum: [
      "searching",
      "accepted",
      "arriving",
      "onRide",
      "completed",
      "cancelled",
    ],
    default: "searching",
  },
},
{ timestamps: true });

export const RideDetails = mongoose.model("RideDetails",rideDetailSchema) 
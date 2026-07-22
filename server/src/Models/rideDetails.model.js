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
  pickup:{
    type:String
  },
  destination:{
    type:String
  },
  driverSocketId: {
    type: String,
    default: null
  },
  userSocketId: {
    type: String,
    default: null
  },

  route: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "RiderRequest",
    required: true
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

  rideOTP: String,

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
  rejectedBy: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Driver"
    }
  ],
},
{ timestamps: true });

export const RideDetails = mongoose.model("RideDetails",rideDetailSchema) 
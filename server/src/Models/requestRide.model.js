import mongoose from "mongoose";


const routeSchema = new mongoose.Schema({
  user:{
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  summary: String,

  distance: {
    text: String,
    value: Number,
  },

  duration: {
    text: String,
    value: Number,
  },

  pickup: {
    address: String,
    location: {
      type: {
        type: String,
        default: "Point",
      },
      coordinates: {
        lng: Number,
        lat: Number
      },
    },
  },

  destination: {
    address: String,
    location: {
      type: {
        type: String,
        default: "Point",
      },
      coordinates: {
        lng: Number,
        lat: Number
      },
    },
  },

  polyline: String,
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

routeSchema.index({ "pickup.location": "2dsphere" });

export const RiderRequest = mongoose.model("RiderRequest", routeSchema);
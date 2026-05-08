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

  /*
    ADD HERE
  */
  pickup: {
    address: String,

    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },

      coordinates: {
        type: [Number],
        required: true,
      },
    },
  },

  destination: {
    address: String,

    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },

      coordinates: {
        type: [Number],
        required: true,
      },
    },
  },

  polyline: String,

},
{ timestamps: true });

routeSchema.index({ "pickup.location": "2dsphere" });

export const RiderRequest = mongoose.model("RiderRequest", routeSchema);
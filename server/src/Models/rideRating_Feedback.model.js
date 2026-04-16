import mongoose, { Schema } from "mongoose";

const rideRatingSchema = new Schema(
  {
    ride: {
      type: Schema.Types.ObjectId,
      ref: "RideDetails",
      required: true,
      unique: true, // one rating record per ride
    },

    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    driver: {
      type: Schema.Types.ObjectId,
      ref: "Driver",
    //   required: true,
    },

    // User → Driver rating
    userRating: {
      feedback: String,
      rating: {
        type: Number,
        min: 1,
        max: 5,
      },
      feedback: String,
    },

    // Driver → User rating
    driverRating: {
     feedback: String,
      rating: {
        type: Number,
        min: 1,
        max: 5,
      },
    },
  },
  { timestamps: true }
);

export const RideRating = mongoose.model(
  "RideRating",
  rideRatingSchema
);
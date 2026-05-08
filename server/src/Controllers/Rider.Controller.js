import { AsyncHandler } from "../Utils/asyncHandler.js";
import { ApiError } from "../Utils/ApiError.js";
import { User } from "../Models/User.model.js";
import { ApiResponse } from "../Utils/ApiResponse.js";
import JWT from "jsonwebtoken";
import { uploadOnCloudinary } from "../Utils/CloudinaryUpload.js";
import { RiderRequest } from "../Models/requestRide.model.js";
import { RideDetails } from "../Models/rideDetails.model.js";
import { Payment } from "../Models/payment.model.js";
import { RideRating } from "../Models/rideRating_Feedback.model.js";

export const requestRide = AsyncHandler(async (req, res) => {
  const getUser = req.user?._id;

  if (!getUser) throw new ApiError(400, "User is Unauthorized");
  const googleData = req.body;

  const route = googleData.routes[0];
  const leg = route.legs[0];

  const routeData = {
    user: getUser,
    summary: route.summary,

    distance: leg.distance,
    duration: leg.duration,

    pickup: {
      address: leg.start_address,
      location: {
        type: "Point",
        coordinates: [leg.start_location.lng, leg.start_location.lat],
      },
    },

    destination: {
      address: leg.end_address,
      location: {
        type: "Point",
        coordinates: {
          lng: leg.end_location.lng,
          lat: leg.end_location.lat,
        },
      },
    },

    polyline: route.overview_polyline.points,
  };

  const savedRoute = await RiderRequest.create(routeData);

  if (!savedRoute) throw new ApiError(400, "Unable to store Request Data");

  const distanceFare = (leg.distance?.value / 1000) * 12;
  
  const RideDetailsData = await RideDetails.create({
    user: getUser,
    route: savedRoute._id,
    fare: {
      baseFare: 50,
      distanceFare,
      timeFare: 0,
      totalFare: 50 + distanceFare + 0,
    },
    status: "searching",
  });
  
  if (!RideDetailsData)
    throw new ApiError(400, "Unable to store Ride Detail Data");

  /*
  FIND NEARBY DRIVERS
*/
  const pickupLongitude = leg.start_location.lng;

  const pickupLatitude = leg.start_location.lat;

  const nearbyDrivers = await Driver.find({
    driverStatus: "Online",

    _id: {
      $nin: ride.rejectedDrivers,
    },

    location: {
      $near: {
        $geometry: {
          type: "Point",
          coordinates: [pickupLongitude, pickupLatitude],
        },

        $maxDistance: 5000,
      },
    },
  });

  console.log(nearbyDrivers);

  const io = getIO();

  nearbyDrivers.forEach((driver) => {
    if (driver.socketId) {
      io.to(driver.socketId).emit("newRideRequest", {
        pickup: savedRoute.pickup,
        destination: savedRoute.destination,
        riderId: RideDetailsData._id,
      });
    }
  });


  /*
  WAIT 30 SECONDS
*/
  setTimeout(async () => {
    const ride = await RideDetails.findById(RideDetailsData._id);

    /*
    If nobody accepted
  */
    if (ride.status === "searching") {
      /*
      Notify rider
    */
      io.to(req.user.socketId).emit("noDriverFound");
    }
  }, 30000);

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { savedRoute, RideDetailsData },
        "Ride Request is Successfully",
      ),
    );
});

export const cancelRide = AsyncHandler(async (req, res) => {
  const getUser = req.user?._id;

  if (!getUser) throw new ApiError(400, "User is Unauthorized");

  const { locationId } = req?.params;

  if (!locationId) throw new ApiError(400, "Unable to find Location Id");

  const findUser = await RiderRequest.findByIdAndUpdate(
    {
      user: getUser,
      _id: locationId,
    },
    {
      $set: {
        status: "cancelled",
      },
    },
    {
      new: true,
    },
  );

  if (!findUser) throw new ApiError(400, "Can't find User in Database");

  return res
    .status(200)
    .json(new ApiResponse(200, findUser, "Rider Cancel Successfully"));
});

export const getActiveRide = AsyncHandler(async (req, res) => {
  const getUser = req.user?._id;
  if (!getUser) throw new ApiError(400, "User is Unauthorized");

  const findUser = await RideDetails.findOne({
    user: getUser,
    status: {
      $in: ["accepted", "arriving", "onRide"],
    },
  });

  if (findUser) {
    return res
      .status(200)
      .json(new ApiResponse(200, findUser, "Rider is Active"));
  }

  return res.status(200).json(new ApiResponse(200, {}, "Rider is Not Active"));
});

export const getRideHistory = AsyncHandler(async (req, res) => {
  const getUser = req.user?._id;

  if (!getUser) throw new ApiError(400, "User is Unauthorized");
  const savedRoute = await RiderRequest.find({
    user: getUser,
  });

  if (!savedRoute) {
    return res
      .status(200)
      .json(new ApiResponse(200, [], "No saved locations found"));
  }

  return res
    .status(200)
    .json(new ApiResponse(200, savedRoute, "Get User History Successfully"));
});

export const getRideDetails = AsyncHandler(async (req, res) => {
  const getUser = req.user?._id;

  if (!getUser) throw new ApiError(400, "User is Unauthorized");

  const { locationId } = req?.params;

  if (!locationId) throw new ApiError(400, "Unable to find Location Id");

  const findDetails = await RideDetails.find({
    user: getUser,
    route: locationId,
  });

  if (!findDetails) throw new ApiError(400, "Can't find User in Database");

  return res
    .status(200)
    .json(new ApiResponse(200, findDetails, "Ride Detail Fetch Successfully"));
});

export const rate_feedbackDriver = AsyncHandler(async (req, res) => {
  const getUser = req.user?._id;

  if (!getUser) throw new ApiError(400, "User is Unauthorized");

  const { locationId } = req?.params;

  if (!locationId) throw new ApiError(400, "Unable to find Location Id");

  const { rating, feedback } = req?.body;

  if (typeof rating !== "number" || rating < 1 || rating > 5) {
    throw new ApiError(400, "Rating must be between 1 and 5");
  }

  if (feedback && typeof feedback !== "string") {
    throw new ApiError(400, "Feedback should be a string");
  }

  const createFeedback = await RideRating.create({
    user: getUser,
    ride: locationId,
    userRating: {
      feedback,
      rating,
    },
  });

  if (!createFeedback)
    throw new ApiError(500, "Unable to create Collection in rating feedback");

  return res
    .status(200)
    .json(new ApiResponse(200, createFeedback, "Create Feedback successfully"));
});

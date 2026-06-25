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
import { getIO } from "../Sockets/socket.js";
import { Driver } from "../Models/driver.model.js";

export const requestRide = AsyncHandler(async (req, res) => {
  console.log("Controller Hit");

  const getUser = req.user?._id;

  if (!getUser) throw new ApiError(400, "User is Unauthorized");

  console.log("User Found:", getUser);

  const { pickup, destination } = req.body;

  console.log("Route Data Received");

  const routeData = {
    user: getUser,

    pickup: {
      address: pickup.address,

      location: {
        type: "Point",

        coordinates: [pickup.lng, pickup.lat],
      },
    },

    destination: {
      address: destination.address,

      location: {
        type: "Point",

        coordinates: [destination.lng, destination.lat],
      },
    },
  };

  const savedRoute = await RiderRequest.create(routeData);

  console.log("Saved Route:", savedRoute?._id);

  if (!savedRoute) {
    throw new ApiError(400, "Unable to store Request Data");
  }

  function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;

    const dLat = ((lat2 - lat1) * Math.PI) / 180;

    const dLon = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  const km = calculateDistance(
    pickup.lat,
    pickup.lng,
    destination.lat,
    destination.lng,
  );

  const distanceFare = km * 12;

  const generateOTP = () => {
    return Math.floor(1000 + Math.random() * 9000).toString();
  };

  const rideOTP = generateOTP();

  const RideDetailsData = await RideDetails.create({
    user: getUser,
    route: savedRoute._id,
    fare: {
      baseFare: 50,
      distanceFare,
      timeFare: 0,
      totalFare: 50 + distanceFare,
    },
    rideOTP,
    status: "searching",
  });

  // console.log("Ride Details Created:", RideDetailsData?._id);

  const allDrivers = await Driver.find();
  // console.log(allDrivers);

  const pickupLongitude = pickup.lng;
  const pickupLatitude = pickup.lat;

  const nearbyDrivers = await Driver.find({
    driverStatus: "Online",

    _id: {
      $nin: [],
    },

    location: {
      $near: {
        $geometry: {
          type: "Point",
          coordinates: [pickupLongitude, pickupLatitude],
        },
        $maxDistance: 50000,
      },
    },
  });

  console.log("Nearby Drivers:", nearbyDrivers.length);

  const io = getIO();

  for (const driver of nearbyDrivers) {
    console.log("Sending ride request to:", driver?.socketId);

    io.to(driver.socketId).emit("newRideRequest", {
      rideId: RideDetailsData._id,
      pickup: savedRoute.pickup,
      destination: savedRoute.destination,
      fare: RideDetailsData.fare.totalFare,
    });
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        savedRoute,
        RideDetailsData,
      },
      "Ride Request is Successfully",
    ),
  );
});

export const cancelRide = AsyncHandler(async (req, res) => {
  const getUser = req.user?._id;

  if (!getUser) {
    throw new ApiError(401, "User is Unauthorized");
  }

  const { locationId } = req.params;

  if (!locationId) {
    throw new ApiError(400, "Unable to find Location Id");
  }

  // Find ride
  const findRide = await RideDetails.findOne({
    user: getUser,
    _id: locationId,
  });

  if (!findRide) {
    throw new ApiError(404, "Ride not found");
  }

  // Check status
  if (findRide.status === "cancelled") {
    throw new ApiError(400, "Ride already cancelled");
  }

  if (findRide.status === "completed") {
    throw new ApiError(400, "Completed ride cannot be cancelled");
  }

  // Cancel ride
  findRide.status = "cancelled";

  const updatedRide = await findRide.save({
    validateBeforeSave: false,
  });

  // Socket emit
  const io = getIO();

  if (updatedRide.driver) {
    const driver = await Driver.findById(updatedRide.driver);

    if (driver?.socketId) {
      io.to(driver.socketId).emit("ride:cancelled", {
        rideId: updatedRide._id,
      });
    }
  }

  return res
    .status(200)
    .json(new ApiResponse(200, updatedRide, "Ride Cancelled Successfully"));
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
  }).populate("driver");

  if (!findDetails) throw new ApiError(400, "Can't find User in Database");

  console.log("Testing: ", findDetails);

  return res
    .status(200)
    .json(new ApiResponse(200, findDetails, "Ride Detail Fetch Successfully"));
});

export const rate_feedbackDriver = AsyncHandler(async (req, res) => {
  const getUser = req.user?._id;

  if (!getUser) {
    throw new ApiError(401, "User is Unauthorized");
  }

  const { rideId } = req.params;

  if (!rideId) {
    throw new ApiError(400, "Ride ID is required");
  }

  const { rating, feedback } = req.body;

  if (typeof rating !== "number" || rating < 1 || rating > 5) {
    throw new ApiError(400, "Rating must be between 1 and 5");
  }

  let rideRating = await RideRating.findOne({
    ride: rideId,
  });

  // create if not exists
  if (!rideRating) {
    rideRating = await RideRating.create({
      ride: rideId,
      user: getUser,
      userRating: {
        rating,
        feedback,
      },
    });
  } else {
    // prevent duplicate user rating
    if (rideRating.userRating?.rating) {
      throw new ApiError(400, "User already rated this ride");
    }

    rideRating.userRating = {
      rating,
      feedback,
    };

    await rideRating.save();
  }

  return res
    .status(200)
    .json(new ApiResponse(200, rideRating, "Driver rated successfully"));
});

import { RideDetails } from "../Models/rideDetails.model.js";
import { ApiError } from "../Utils/ApiError.js";
import { AsyncHandler } from "../Utils/AsyncHandler.js";
import { ApiResponse } from "../Utils/ApiResponse.js";
import { Driver } from "../Models/driver.model.js";
import { RideRating } from "../Models/rideRating_Feedback.model.js";
import { getIO } from "../Sockets/socket.js";

export const acceptRide = AsyncHandler(async (req, res) => {
  const { rideId, driverId } = req.body;

  if (!rideId || !driverId)
    throw new ApiError(400, "Ride ID and Driver ID are required");

  // Verify driver exists and is available
  const driver = await Driver.findById(driverId);
  if (!driver) throw new ApiError(404, "Driver not found");
  if (driver.isOnRide)
    throw new ApiError(400, "You are already on a ride. Finish or cancel it before accepting another.");

  // Verify ride is still searching for a driver
  // (the schema's actual status values are "searching"/"accepted"/"arriving"/"onRide"/"completed"/"cancelled" -
  // this used to compare against "pending", which never occurs, so the guard never fired)
  const ride = await RideDetails.findById(rideId);
  if (!ride) throw new ApiError(404, "Ride not found");
  if (ride.status !== "searching")
    throw new ApiError(400, `Ride is already ${ride.status}`);

  const updatedRide = await RideDetails.findByIdAndUpdate(
    rideId,
    {
      $set: {
        driver: driverId,
        status: "accepted",
        driverSocketId: driver?.socketId
      },
    },
    { new: true },
  )
  .select("-rideOTP -rejectedBy")
  // .populate("driver")

  driver.isOnRide = true

  await driver.save({validateBeforeSave: false});

  return res
    .status(200)
    .json(new ApiResponse(200, updatedRide, "Ride Accepted"));
});

export const rejectRide = AsyncHandler(async (req, res) => {
  const { rideId, driverId } = req.body;

  if (!rideId || !driverId)
    throw new ApiError(400, "Ride ID and Driver ID are required");

  const ride = await RideDetails.findById(rideId);
  if (!ride) throw new ApiError(404, "Ride not found");
  if (ride.status !== "searching")
    throw new ApiError(400, `Ride is already ${ride.status}`);

  // Check if driver already rejected this ride
  const alreadyRejected = ride.rejectedBy.includes(driverId);
  if (alreadyRejected)
    throw new ApiError(400, "You have already rejected this ride");

  // Add driver to rejectedBy list
  const updatedRide = await RideDetails.findByIdAndUpdate(
    rideId,
    {
      $addToSet: { rejectedBy: driverId } // addToSet avoids duplicates
    },
    { new: true }
  );

  // Check if NO drivers are left to accept the ride
  const availableDrivers = await Driver.find({
    _id: { $nin: updatedRide.rejectedBy }, // not in rejected list
    isAvailable: true,
    isOnRide: false
  });

  if (availableDrivers.length === 0) {
  await RideDetails.findByIdAndUpdate(rideId, {
    $set: { status: "no_drivers_available" },
  });

  return res
    .status(200)
    .json(new ApiResponse(200, { noDriversAvailable: true, rideId }, "No drivers available for this ride"));
}

return res
  .status(200)
  .json(new ApiResponse(200, { noDriversAvailable: false, updatedRide }, "Ride rejected, notifying other drivers"));
});


export const startRide = AsyncHandler(async (req, res) => {
  const { rideId, otp } = req.body;

  if (!rideId || !otp)
    throw new ApiError(400, "Ride ID and OTP are required");

  const ride = await RideDetails.findById(rideId);
  if (!ride) throw new ApiError(404, "Ride not found");
  if (ride.status !== "accepted")
    throw new ApiError(400, "Ride is not Accepted");

  if (String(ride.rideOTP) !== String(otp))
    throw new ApiError(400, "Invalid OTP");

  ride.status = "onRide";
  const startedRide = await ride.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new ApiResponse(200, startedRide, "Ride Started Successfully"));
});

export const endRide = AsyncHandler(async (req, res) => {
  const { rideId } = req.body;
  if (!rideId) throw new ApiError(400, "Ride ID is required");

  const ride = await RideDetails.findById(rideId);
  if (!ride) throw new ApiError(404, "Ride not found");
  if (ride.status !== "onRide")
    throw new ApiError(400, "Ride Status is not On Ride");

  // TODO: hook up real payment confirmation before marking completed
  ride.status = "completed";
  ride.paymentStatus = "Success";

  const rideCompleted = await ride.save({ validateBeforeSave: false });

  await Driver.findByIdAndUpdate(ride.driver, {
    $set: { isOnRide: false },
  });

  return res
    .status(200)
    .json(new ApiResponse(200, rideCompleted, "Ride Completed Successfully"));
});

export const cancelRideByDriver = AsyncHandler(async (req, res) => {
  const { rideId, driverId } = req.body;

  if (!rideId || !driverId)
    throw new ApiError(400, "Ride ID and Driver ID are required");

  const ride = await RideDetails.findById(rideId);
  if (!ride) throw new ApiError(404, "Ride not found");
  if (driverId !== ride.driver?.toString())
    throw new ApiError(400, "Driver not match");
  if (ride.status === "completed")
    throw new ApiError(400, "Unable to cancel ride now");

  await Driver.findByIdAndUpdate(driverId, { $set: { isOnRide: false } });

  ride.driver = null;
  ride.status = "searching";
  ride.rejectedBy = [...(ride.rejectedBy || []), driverId];

  const saveCancelRide = await ride.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new ApiResponse(200, saveCancelRide, "Ride Cancelled Successfully"));
});

export const getDriverRideHistory = AsyncHandler(async(req,res)=>{
  const {driverId} = req?.body;

  if(!driverId) throw new ApiError(400,"Unable to get Driver ID");

  const driver = await Driver.findById(driverId);

  if(!driver) throw new ApiError(400,"Driver Not Found");

  const rideHistory = await RideDetails.find({driver:driver._id});

  if(!rideHistory) new ApiResponse(200,"No Ride History Found");


  return res
  .status(200)
  .json(new ApiResponse(200,rideHistory,"Ride History"))

})

export const getRideDetails = AsyncHandler(async(req,res)=>{

  const {driverId,rideId} = req?.body;

  if(!driverId || !rideId) throw new ApiError(400,"Unable to get Driver ID And Ride ID");

  const driver = await Driver.findById(driverId);

  if(!driver) throw new ApiError(400,"Driver Not Found");

  const getRide = await RideDetails.findOne(
    {
      driver:driver._id,
      _id: rideId
    },
  );

  if(!getRide) throw new ApiError(400,"Ride Not Found");

  return res
  .status(200)
  .json(new ApiResponse(200,getRide,"Get Current Ride Details"))

});

export const getAvailableRides = AsyncHandler(async (req, res) => {
  const { driverId } = req.params;

  const rides = await RideDetails.find({
    status: "searching",
    rejectedBy: { $nin: [driverId] } // exclude rides this driver rejected
  }).populate("route");

  return res
    .status(200)
    .json(new ApiResponse(200, rides, "Available rides fetched"));
});

export const getRideRating = AsyncHandler(async (req, res) => {
  const { rideId } = req.params;
  if (!rideId) {
    throw new ApiError(400, "Ride ID is required");
  }

  const rideRating = await RideRating.findOne({ ride: rideId });

  // Don't throw — "not yet rated" is a valid state, not an error
  return res.status(200).json(
    new ApiResponse(200, rideRating || null, rideRating ? "Rating found" : "No rating yet")
  );
});

export const rateDriverByUser = AsyncHandler(async (req, res) => {
  const userId = req.driver?._id; // match whatever your auth middleware sets
  if (!userId) {
    throw new ApiError(401, "User Unauthorized");
  }

  const { rideId } = req.params;
  if (!rideId) {
    throw new ApiError(400, "Ride ID is required");
  }

  const { rating, feedback } = req.body;
  if (typeof rating !== "number" || rating < 1 || rating > 5) {
    throw new ApiError(400, "Rating must be between 1 and 5");
  }

  const ride = await RideDetails.findById(rideId);
  if (!ride) {
    throw new ApiError(404, "Ride not found");
  }

  let rideRating = await RideRating.findOne({ ride: rideId });

  if (!rideRating) {
    rideRating = await RideRating.create({
      ride: rideId,
      user: userId,          // schema field is "user", not "rider"
      driver: ride.driver,
      riderRating: { rating, feedback },
    });
    return res
      .status(201)
      .json(new ApiResponse(201, rideRating, "Driver rated successfully"));
  }

  if (rideRating.riderRating?.rating) {
    throw new ApiError(400, "You have already rated this driver");
  }

  rideRating.riderRating = { rating, feedback };
  await rideRating.save();

  return res
    .status(200)
    .json(new ApiResponse(200, rideRating, "Driver rated successfully"));
});

export const getEarningsSummary = AsyncHandler(async (req, res) => {
  const { driverId } = req?.body;

  if (!driverId) throw new ApiError(400, "Unable to get Driver ID");

  const driver = await Driver.findById(driverId);

  if (!driver) throw new ApiError(400, "Driver Not Found");

  const ride = await RideDetails.find({
    driver: driver._id,
  });

  if (!ride) throw new ApiError(400, "Ride Not Found");

  return res
  .status(200)
  .json(new ApiResponse(200,ride,"Successfully Get Earning Summary"))
});

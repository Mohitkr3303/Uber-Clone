import { status } from "init";
import { RideDetails } from "../Models/rideDetails.model.js";
import { ApiError } from "../Utils/ApiError.js";
import { AsyncHandler } from "../Utils/asyncHandler.js";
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
  if (driver.isOnRide) throw new ApiError(400, "Driver is already on a ride");

  // Verify ride is still pending
  const ride = await RideDetails.findById(rideId);
  if (!ride) throw new ApiError(404, "Ride not found");
  if (ride.status !== "pending")
    throw new ApiError(400, `Ride is already ${ride.status}`);

  const updatedRide = await RideDetails.findByIdAndUpdate(
    rideId,
    {
      $set: {
        driver: driverId,
        status: "accepted",
      },
    },
    { new: true },
  ).populate("driver"); // optional: return driver details

  driver.isOnRide = true

  await driver.save({validateBeforeSave: false});

  const io = getIO()

  io.to(driver.socketId).emit("ride:accepted")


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
  if (ride.status !== "pending")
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
    // No drivers left — notify the rider
    await RideDetails.findByIdAndUpdate(rideId, {
      $set: { status: "no_drivers_available" }
    });

    // TODO: Send socket/push notification to rider
    return res
      .status(200)
      .json(new ApiResponse(200, null, "No drivers available for this ride"));
  }

  // TODO: Send socket notification to next available drivers

  return res
    .status(200)
    .json(new ApiResponse(200, updatedRide, "Ride rejected, notifying other drivers"));
});


export const startRide = AsyncHandler(async (req,res)=>{

  const { rideId } = req.body;

  if (!rideId)
    throw new ApiError(400, "Ride ID are required");

  const ride = await RideDetails.findById(rideId);

  if (!ride) throw new ApiError(404, "Ride not found");

  if(ride.status !== "accepted") throw new ApiError(400,"Ride is not Accepted")

  ride.status = "onRide"

  await ride.save({validateBeforeSave: false});

  // todo socket Connection
  

})

export const endRide = AsyncHandler(async(req,res)=>{
  const { rideId } = req.body;

  if (!rideId)
    throw new ApiError(400, "Ride ID are required");

  const ride = await RideDetails.findById(rideId);

  if (!ride) throw new ApiError(404, "Ride not found");

  if(ride.status !== "onRide") throw new ApiError(400,"Ride Status is not On Ride");


  let payment;

  // TODO: socket id show payment and if Customer payment is successfully then send true

  if(!payment) throw new ApiError(400,"Payment Failed");

  ride.status = "completed"
  ride.paymentStatus = "Success"


  const rideCompleted = await ride.save({validateBeforeSave: false});

  // TODO: socket io Disconnect

  const findDriver = await Driver.findByIdAndUpdate(
    ride.driver.toString(),
    {
      $set: {
        isOnRide: false
      }
    },
    {
      new: true
    }
  )


  return res
  .status(200)
  .json(new ApiResponse(200,rideCompleted,"Ride Completed Successfully"))
})

export const cancelRideByDriver = AsyncHandler(async(req,res)=>{

   const { rideId, driverId } = req.body;

  if (!rideId || !driverId)
    throw new ApiError(400, "Ride ID and Driver ID are required");

  const ride = await RideDetails.findById(rideId);

  if(!ride) throw new ApiError(400,"Ride not found");

  if(driverId !== ride.driver.toString()) throw new ApiError(400,"Driver not match");

  if(ride !== "completed") throw new ApiError(400,"Unable to cancel ride now")

  const driver = await Driver.findByIdAndUpdate(
    driverId,
    {
      $set: {
        isOnRide: false
      }
    },
    {
      new: true
    }

  );

  ride.driver = null
  ride.rejectedBy = driverId
  ride.status = "searching"

  const saveCancelRide = await ride.save({validateBeforeSave: false});

  // Step 10 → Notify Rider
  // Step 11 → Find Nearby Drivers Again
  // Step 12 → Emit New Ride Request
  // Step 13 → Timeout Again


  return res
  .status(200)
  .json(new ApiResponse(200,saveCancelRide,"Ride Cancel Successfully"));
  
})

export const getDriverRideHistory = AsyncHandler(async(req,res)=>{
  const {driverId} = req?.body;

  if(!driverId) throw new ApiError(400,"Unable to get Driver ID");

  const driver = await Driver.findById(driverId);

  if(!driver) throw new ApiError(400,"Driver Not Found");

  const rideHistory = await RideDetails.find(driver._id);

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
    status: "pending",
    rejectedBy: { $nin: [driverId] } // exclude rides this driver rejected
  });

  return res
    .status(200)
    .json(new ApiResponse(200, rides, "Available rides fetched"));
});

export const rateUserByDriver = AsyncHandler(async (req, res) => {

  const driverId = req.driver?._id;

  if (!driverId) {
    throw new ApiError(401, "Driver Unauthorized");
  }

  const { rideId } = req.params;

  if (!rideId) {
    throw new ApiError(400, "Ride ID is required");
  }

  const { rating, feedback } = req.body;

  if (typeof rating !== "number" || rating < 1 || rating > 5) {
    throw new ApiError(400, "Rating must be between 1 and 5");
  }

  const rideRating = await RideRating.findOne({
    ride: rideId,
  });

  if (!rideRating) {
    throw new ApiError(404, "Ride rating record not found");
  }

  // prevent duplicate rating
  if (rideRating.driverRating?.rating) {
    throw new ApiError(400, "Driver already rated this user");
  }

  rideRating.driver = driverId;

  rideRating.driverRating = {
    rating,
    feedback,
  };

  await rideRating.save();

  return res.status(200).json(
    new ApiResponse(
      200,
      rideRating,
      "User rated successfully"
    )
  );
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

import { status } from "init";
import { RideDetails } from "../Models/rideDetails.model.js";
import { ApiError } from "../Utils/ApiError.js";
import { AsyncHandler } from "../Utils/asyncHandler.js";
import { ApiResponse } from "../Utils/ApiResponse.js";
import { Driver } from "../Models/driver.model.js";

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

export const startRide = AsyncHandler(async (req,res)=>{

  const { rideId, driverId } = req.body;

  if (!rideId || !driverId)
    throw new ApiError(400, "Ride ID and Driver ID are required");

  const ride = await RideDetails.findById(rideId);

  if (!ride) throw new ApiError(404, "Ride not found");

  if(ride.status !== "accepted") throw new ApiError(400,"Ride is not Accepted")

  ride.status = "onRide"

  await ride.save({validateBeforeSave: false});

  // todo socket Connection
  

})

export const endRide = AsyncHandler(async(req,res)=>{
  const { rideId, driverId } = req.body;

  if (!rideId || !driverId)
    throw new ApiError(400, "Ride ID and Driver ID are required");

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
    driverId,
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

  
  
})

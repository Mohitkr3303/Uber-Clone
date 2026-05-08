import { Driver } from "../Models/driver.model.js";
import { RideDetails } from "../Models/rideDetails.model.js";
import { ApiError } from "../Utils/ApiError.js";
import { getIO } from "./socket.js";

export const rideSocketHandler = (socket) => {
  const io = getIO();

  /*
    Driver Live Location
  */
  socket.on("updateDriverLocation", async (data) => {
    const { driverId, latitude, longitude } = data;

    /*
      Update driver location
    */
    await Driver.findByIdAndUpdate(driverId, {
      socketId: socket.id,

      location: {
        type: "Point",

        coordinates: [longitude, latitude],
      },
    });
  });

  /*
    Driver Accept Ride
  */
  socket.on("acceptRide", async (data) => {

  const {
    rideId,
    driverId,
  } = data;

  /*
    Update ride
  */
  const updatedRide =
    await RideDetails.findByIdAndUpdate(
      rideId,
      {
        $set: {
          driver: driverId,
          status: "accepted",
        },
      },
      {
        new: true,
      }
    ).populate("user");

  /*
    Rider socket id
  */
  const riderSocketId =
    updatedRide.user.socketId;

  /*
    Notify rider
  */
  io.to(riderSocketId).emit(
    "rideAccepted",
    updatedRide
  );

});

  /*
    Driver Reject Ride
  */
 socket.on("rejectRide", async (data) => {

  const {
    rideId,
    driverId,
  } = data;

  /*
    Store rejection
  */
  await RideDetails.findByIdAndUpdate(
    rideId,
    {
      $addToSet: {
        rejectedDrivers: driverId,
      },
    }
  );

});

socket.on("startRide",(data)=>{

  const {
    rideId,
    driverId,
  } = data;

  

})




socket.on("endRide",(data)=>{

})




};

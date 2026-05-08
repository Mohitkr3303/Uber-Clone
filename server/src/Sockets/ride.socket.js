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
    const { rideId, driverId } = data;

   if (!rideId || !driverId)
      throw new ApiError(401, "Rider Id And Driver Id is Required");

    const updateData = await RideDetails.findByIdAndUpdate(
      rideId,
      {
        $set: {
          driver: driverId,
        },
      },
      {
        new: true,
      },
    );
    console.log(updateData);
  });

  /*
    Driver Reject Ride
  */
  socket.on("rejectRide", async (data) => {
    console.log(data);
  });
};

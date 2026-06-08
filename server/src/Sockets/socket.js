import { Driver } from "../Models/driver.model.js";
import { RideDetails } from "../Models/rideDetails.model.js";
import { User } from "../Models/User.model.js";

let io;

export const initializeSocket = (server) => {
  io = server;

  io.on("connection", (socket) => {

    console.log("Socket Connected:", socket.id);

  // socket.emit("testSocket", {
  //   message: "Socket is working",
  // });

    console.log("Connected:", socket.id);

    // Driver Online
    socket.on(
      "driver:online",
      async (driverId) => {

        await Driver.findByIdAndUpdate(
          driverId,
          {
            socketId: socket.id,
            isOnRide: true,
          }
        );
      }
    );

    // Driver Accept
    socket.on(
      "driver:accept",
      async (data) => {
        console.log("driver:accept: ",data.DriverID);
        await RideDetails.findByIdAndUpdate(
          data.rideId,
          {
            driver: data.DriverID,
            status: "accepted"
          }
        );
      }
    );

    // Driver Reject
    socket.on(
      "driver:reject",
      async (data) => {

        console.log("data.driverId: ",data);

        await RideDetails.findByIdAndUpdate(
          data.rideId,
          {
            rejectedBy: [data.DriverID],
          }
        );
      }
    );

    // User Online
    socket.on(
      "user:online",
      async (userId) => {

        await User.findByIdAndUpdate(
          userId,
          {
            socketId: socket.id,
          }
        );
      }
    );

    // Live Location
    socket.on(
      "driver:location",
      async (data) => {

        const { rideId, lat, lng, driverId } =
          data;

        // find ride user

        const ride =
          await RideDetails.findById(
            rideId
          ).populate("user");



        if (!ride?.user?.socketId)
          return;

        const driverDetails = await Driver.findById(ride?.driver)

        io.to(
          ride.user.socketId
        ).emit(
          "driver:liveLocation",
          {
            lat,
            lng,
            driverDetails
          }
        );
      }
    );

    // Disconnect
    socket.on(
      "disconnect",
      async () => {

        console.log(
          "Disconnected",
          socket.id
        );

        await Driver.findOneAndUpdate(
          {
            socketId: socket.id,
          },
          {
            isAvailable: false,
            socketId: null,
          }
        );
      }
    );
  });
};

export const getIO = () => {
  if (!io)
    throw new Error(
      "Socket not initialized"
    );

  return io;
}; 
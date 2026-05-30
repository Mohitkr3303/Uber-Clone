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

        await RideDetails.findByIdAndUpdate(
          data.rideId,
          {
            driver: data.driverId,
            status: "accepted"
          }
        );
      }
    );

    // Driver Reject
    socket.on(
      "driver:reject",
      async (data) => {

        await RideDetails.findByIdAndUpdate(
          data.rideId,
          {
            rejectedBy: [data.driverId],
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

        const { rideId, lat, lng } =
          data;

        // find ride user

        const ride =
          await RideDetails.findById(
            rideId
          ).populate("user");

          console.log(ride)

        if (!ride?.user?.socketId)
          return;

        io.to(
          ride.user.socketId
        ).emit(
          "driver:liveLocation",
          {
            lat,
            lng,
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
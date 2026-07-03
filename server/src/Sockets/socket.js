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
    socket.on("driver:online", async (driverId) => {
      await Driver.findByIdAndUpdate(driverId, {
        socketId: socket.id,
      });
    });

    socket.on("driver:offline", async (driverId) => {
      await Driver.findByIdAndUpdate(driverId, {
        socketId: null,
      });
    });

    // Driver cancelled after accepting — notify rider, re-open ride for searching
socket.on("driver:notifyCancel", async (data) => {
  const { rideId } = data;
  const ride = await RideDetails.findById(rideId).populate("user");
  if (!ride?.user?.socketId) return;
  io.to(ride.user.socketId).emit("rideCancelled", { rideId });
});

    // Driver already accepted via REST — just notify rider + join chat room
    socket.on("driver:notifyAccept", async (data) => {
      const { rideId } = data;
      socket.join(`ride_${rideId}`);

      console.log("Testing Data: ",data);

      const ride = await RideDetails.findById(rideId)
        .populate("user")
        .populate("driver");

      if (!ride?.user?.socketId) return;
      io.to(ride.user.socketId).emit("ride:accepted", ride);
    });

    // Driver rejected (or nobody's left) — notify rider
    socket.on("driver:rideRejected", async (data) => {
      const { rideId, noDriversAvailable } = data;
      if (!noDriversAvailable) return;

      const ride = await RideDetails.findById(rideId).populate("user");
      if (!ride?.user?.socketId) return;
      io.to(ride.user.socketId).emit("no_drivers_available", { rideId });
    });

    // OTP verified, ride started — notify rider
    socket.on("driver:rideStarted", async (data) => {
      const { rideId } = data;
      const ride = await RideDetails.findById(rideId).populate("user");
      if (!ride?.user?.socketId) return;
      io.to(ride.user.socketId).emit("ride:started", ride);
    });

    // Ride completed — notify rider
    socket.on("driver:rideCompleted", async (data) => {
      const { rideId } = data;
      const ride = await RideDetails.findById(rideId).populate("user");
      if (!ride?.user?.socketId) return;
      io.to(ride.user.socketId).emit("ride:completed", ride);
    });

    // User Online
    socket.on("user:online", async (userId) => {
      await User.findByIdAndUpdate(userId, {
        socketId: socket.id,
      });
    });

    socket.on("join:ride", ({ rideId }) => {
      const roomId = `ride_${rideId}`;

      socket.join(roomId);

      console.log(`${socket.id} joined ${roomId}`);
    });

    socket.on("chat:message", (data) => {
      const { rideId, sender, message } = data;

      io.to(`ride_${rideId}`).emit("chat:message", {
        sender,
        message,
        createdAt: new Date(),
      });
    });
    // Live Location
    socket.on("driver:location", async (data) => {
      const { rideId, lat, lng, DriverID } = data;

      console.log("LOCATION RECEIVED", data);

      // find ride user
      const ride = await RideDetails.findById(rideId).populate("user");

      if (!ride?.user?.socketId) return;

      const driverDetails = await Driver.findById(DriverID);

      console.log("driverDetails: ", driverDetails);

      io.to(ride.user.socketId).emit("driver:liveLocation", {
        lat,
        lng,
        ride,
        driverDetails,
      });
    });

    // Disconnect
    socket.on("disconnect", async () => {
      console.log("Disconnected", socket.id);

      await Driver.findOneAndUpdate(
        {
          socketId: socket.id,
        },
        {
          isAvailable: false,
          socketId: null,
        },
      );
    });
  });
};

export const getIO = () => {
  if (!io) throw new Error("Socket not initialized");

  return io;
};

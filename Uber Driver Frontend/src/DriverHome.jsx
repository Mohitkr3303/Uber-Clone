import React, {
  useEffect,
  useState,
} from "react";

import axios from "axios";
import { socket }
from "./socket/socket.js";

function DriverHome() {

  const driverId =
    "YOUR_DRIVER_ID";

  const [ride, setRide] =
    useState(null);

  // ====================
  // DRIVER ONLINE
  // ====================
  useEffect(() => {

    socket.emit(
      "driver:online",
      driverId
    );

    console.log(
      "Driver Online"
    );

  }, []);

  // ====================
  // RECEIVE NEW RIDE
  // ====================
  useEffect(() => {

    socket.on(
      "ride:new",
      (rideData) => {

        console.log(
          "New Ride",
          rideData
        );

        setRide(rideData);
      }
    );

    return () => {
      socket.off(
        "ride:new"
      );
    };

  }, []);

  // ====================
  // ACCEPT RIDE
  // ====================
  const acceptRide =
    async () => {

    try {

      const response =
        await axios.post(
          "http://localhost:3000/api/ride/acceptRide",
          {
            rideId: ride._id,
            driverId,
          }
        );

      console.log(
        response.data
      );

      alert(
        "Ride Accepted"
      );

    } catch (error) {
      console.log(error);
    }
  };

  // ====================
  // REJECT RIDE
  // ====================
  const rejectRide =
    async () => {

    try {

      await axios.post(
        "http://localhost:3000/api/ride/rejectRide",
        {
          rideId: ride._id,
          driverId,
        }
      );

      setRide(null);

    } catch (error) {
      console.log(error);
    }
  };

  // ====================
  // LIVE LOCATION
  // ====================
  useEffect(() => {

    if (!ride) return;

    const watchId =
      navigator.geolocation
        .watchPosition(
          (position) => {

            socket.emit(
              "driver:location",
              {
                rideId:
                  ride._id,

                lat:
                  position
                  .coords
                  .latitude,

                lng:
                  position
                  .coords
                  .longitude,
              }
            );

          }
        );

    return () => {
      navigator.geolocation
        .clearWatch(
          watchId
        );
    };

  }, [ride]);

  // ====================
  // START RIDE
  // ====================
  const startRide =
    async () => {

    await axios.post(
      "http://localhost:3000/api/ride/startRide",
      {
        rideId: ride._id,
      }
    );

    socket.emit(
      "ride:started",
      {
        rideId:
          ride._id,
      }
    );
  };

  // ====================
  // COMPLETE RIDE
  // ====================
  const completeRide =
    async () => {

    await axios.post(
      "http://localhost:3000/api/ride/endRide",
      {
        rideId:
          ride._id,
      }
    );

    socket.emit(
      "ride:completed",
      {
        rideId:
          ride._id,
      }
    );

    setRide(null);
  };

  return (
    <div>

      <h1>
        Driver Panel
      </h1>

      {ride && (
        <div>

          <h2>
            New Ride
          </h2>

          <p>
            Ride ID:
            {ride._id}
          </p>

          <button
            onClick={
              acceptRide
            }
          >
            Accept
          </button>

          <button
            onClick={
              rejectRide
            }
          >
            Reject
          </button>

          <button
            onClick={
              startRide
            }
          >
            Start Ride
          </button>

          <button
            onClick={
              completeRide
            }
          >
            End Ride
          </button>

        </div>
      )}
    </div>
  );
}

export default DriverHome;
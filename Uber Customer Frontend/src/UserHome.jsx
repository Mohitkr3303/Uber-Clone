import React, {
  useEffect,
  useState,
} from "react";

import axios from "axios";

import { socket }
from "./socket/socket.js";

function UserHome() {

  const userId =
   "YOUR_USER_ID";

  const [
    driverLocation,
    setDriverLocation,
  ] = useState(null);

  // ===================
  // USER ONLINE
  // ===================
  useEffect(() => {

    socket.emit(
      "user:online",
      userId
    );

  }, []);

  // ===================
  // BOOK RIDE
  // ===================
  const bookRide =
 async () => {

  try {

    const response =
      await axios.post(
        "http://localhost:8000/api/v1/user/requestRider",
        {
          pickup:
            "Location A",

          destination:
            "Location B",
        },
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

    console.log(
      response.data
    );

  } catch (error) {

    console.log(
      error.response?.data
    );
  }
};

  // ===================
  // RIDE ACCEPTED
  // ===================
  useEffect(() => {

    socket.on(
      "ride:accepted",
      (ride) => {

        alert(
          "Driver Accepted Ride"
        );

        console.log(
          ride
        );
      }
    );

    return () => {
      socket.off(
        "ride:accepted"
      );
    };

  }, []);

  // ===================
  // LIVE LOCATION
  // ===================
  useEffect(() => {

    socket.on(
      "driver:liveLocation",
      (
        location
      ) => {

        console.log(
          location
        );

        setDriverLocation(
          location
        );
      }
    );

    return () => {
      socket.off(
        "driver:liveLocation"
      );
    };

  }, []);

  // ===================
  // RIDE STARTED
  // ===================
  useEffect(() => {

    socket.on(
      "ride:started",
      () => {

        alert(
          "Ride Started"
        );
      }
    );

    return () => {
      socket.off(
        "ride:started"
      );
    };

  }, []);

  // ===================
  // RIDE COMPLETED
  // ===================
  useEffect(() => {

    socket.on(
      "ride:completed",
      () => {

        alert(
          "Ride Completed"
        );
      }
    );

    return () => {
      socket.off(
        "ride:completed"
      );
    };

  }, []);

  return (
    <div>

      <h1>
        User Panel
      </h1>

      <button
        onClick={
          bookRide
        }
      >
        Book Ride
      </button>

      {driverLocation && (
        <div>

          <h2>
            Driver Live
            Location
          </h2>

          <p>
            Latitude:
            {
              driverLocation.lat
            }
          </p>

          <p>
            Longitude:
            {
              driverLocation.lng
            }
          </p>

        </div>
      )}
    </div>
  );
}

export default UserHome;
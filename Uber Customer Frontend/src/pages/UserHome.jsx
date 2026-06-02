import {
  useEffect,
  useState,
} from "react";

import axios from "axios";

import { socket }
from "../socket/socket.js";

function UserHome() {
  const [userId,setUserId] = useState(localStorage.getItem("driver")._id)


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
 const bookRide = async () => {
  const data = {
    geocoded_waypoints: [
      {
        geocoder_status: "OK",
        place_id: "pickup_place_id",
        types: ["street_address"],
      },
      {
        geocoder_status: "OK",
        place_id: "destination_place_id",
        types: ["street_address"],
      },
    ],

    routes: [
      {
        summary: "NH48",

        legs: [
          {
            start_address:
              "Connaught Place, New Delhi, India",

            end_address:
              "Gurgaon, Haryana, India",

            start_location: {
              lat: 28.6139,
              lng: 77.209,
            },

            end_location: {
              lat: 28.4595,
              lng: 77.0266,
            },

            distance: {
              text: "32.5 km",
              value: 32500,
            },

            duration: {
              text: "48 mins",
              value: 2880,
            },

            steps: [
              {
                distance: {
                  text: "5 km",
                  value: 5000,
                },

                duration: {
                  text: "10 mins",
                  value: 600,
                },

                html_instructions:
                  "Head southwest on Outer Circle",

                travel_mode: "DRIVING",
              },

              {
                distance: {
                  text: "27.5 km",
                  value: 27500,
                },

                duration: {
                  text: "38 mins",
                  value: 2280,
                },

                html_instructions:
                  "Take NH48 toward Gurgaon",

                travel_mode: "DRIVING",
              },
            ],
          },
        ],

        overview_polyline: {
          points:
            "a~l~Fjk~uOwHJy@Pz@b@f@l@p@r@v@x@~@|@`A|A~AjBvBzB|BnCrCtCvDvDfEvExFvGxHxIzJzK|L~MnN|OpP|QrRtStTuUvVvWxXzY|Z~[`\\~]^_@`AaBbCcDeEfFgGhHiIjJkKlLmMnNoOpPqQrRsStTuUvVwWxXyYzZaAbBcCdDeEfFgGhHiIjJkKlLmMnNoOpPqQrRsStTuUvV",
        },
      },
    ],

    status: "OK",
  };

  try {
    const response = await axios.post(
      "http://localhost:8000/api/v1/Rider/requestRider",
      data,
      {
        withCredentials: true, // IMPORTANT
        headers: {
          "Content-Type":
            "application/json",
        },
      }
    );

    console.log(response.data);
  } catch (error) {
    console.log(
      "Error:",
      error.response?.data ||
        error.message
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
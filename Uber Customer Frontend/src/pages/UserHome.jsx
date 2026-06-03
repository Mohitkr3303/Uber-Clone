import { useEffect, useState } from "react";
import axios from "axios";
import { socket } from "../socket/socket.js";
import MapComponent from "../components/MapComponent.jsx";

function UserHome() {
  const CustomerID = JSON.parse(
    localStorage.getItem("customer")
  )?._id;
  const [pickup, setPickup] =
  useState(null);

const [
  destination,
  setDestination,
] = useState(null);

  const [driverLocation, setDriverLocation] =
    useState(null);

  const [rideStatus, setRideStatus] =
    useState("Idle");

  // ===================
  // USER ONLINE
  // ===================
  useEffect(() => {
    socket.emit(
      "user:online",
      CustomerID
    );
  }, []);

  // ===================
  // BOOK RIDE
  // ===================
  const bookRide = async () => {
    const data = {
  pickup: {
    address:
      "Connaught Place",
    lat: pickup[0],
    lng: pickup[1],
  },

  destination: {
    address:
      "Gurgaon",
    lat: destination[0],
    lng: destination[1],
  },
};

    try {
      setRideStatus(
        "Searching Driver..."
      );

      const response =
        await axios.post(
          "http://localhost:8000/api/v1/Rider/requestRider",
          data,
          {
            withCredentials: true,
            headers: {
              "Content-Type":
                "application/json",
            },
          }
        );

      console.log(
        response.data
      );
    } catch (error) {
      console.log(
        error.response?.data ||
          error.message
      );

      setRideStatus(
        "Booking Failed"
      );
    }
  };

  // ===================
  // SOCKET EVENTS
  // ===================
  useEffect(() => {
    socket.on(
      "ride:accepted",
      (ride) => {
        setRideStatus(
          "Driver Assigned"
        );

        alert(
          "Driver Accepted Ride"
        );

        console.log(ride);
      }
    );

    socket.on(
      "driver:liveLocation",
      (location) => {
        setDriverLocation(
          location
        );
      }
    );

    socket.on(
      "ride:started",
      () => {
        setRideStatus(
          "Ride Started"
        );

        alert(
          "Ride Started"
        );
      }
    );

    socket.on(
      "ride:completed",
      () => {
        setRideStatus(
          "Ride Completed"
        );

        alert(
          "Ride Completed"
        );
      }
    );

    return () => {
      socket.off(
        "ride:accepted"
      );

      socket.off(
        "driver:liveLocation"
      );

      socket.off(
        "ride:started"
      );

      socket.off(
        "ride:completed"
      );
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center items-center p-5">
      <div className="bg-white shadow-2xl rounded-3xl p-8 w-full max-w-md">

        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold">
            🚖 Ride Booking
          </h1>

          <p className="text-gray-500 mt-2">
            Welcome Customer
          </p>
        </div>

        {/* Ride Info */}
        <div className="bg-gray-50 rounded-2xl p-4 mb-5 border">
          <h2 className="font-semibold text-lg mb-3">
            Trip Details
          </h2>

          <div className="space-y-4">

  <div>
    <p className="text-sm text-gray-500 mb-2">
      Pickup Location
    </p>

    <MapComponent
      position={pickup}
      setPosition={
        setPickup
      }
    />
  </div>

  <div>
    <p className="text-sm text-gray-500 mb-2">
      Destination
      Location
    </p>

    <MapComponent
      position={
        destination
      }
      setPosition={
        setDestination
      }
    />
  </div>

</div>
        </div>

        {/* Ride Status */}
        <div className="bg-black text-white rounded-2xl p-4 mb-5 text-center">
          <p className="text-sm text-gray-300">
            Ride Status
          </p>

          <h2 className="text-xl font-bold mt-1">
            {rideStatus}
          </h2>
        </div>

        {/* Driver Location */}
        {driverLocation && (
  <div className="mb-5">
    <h2 className="font-bold text-lg mb-2">
      Driver Tracking
    </h2>

    <MapComponent
      pickup={pickup}
      destination={
        destination
      }
      driverLocation={
        driverLocation
      }
    />
  </div>
)}

        {/* Button */}
        <button
          onClick={
            bookRide
          }
          className="w-full bg-black text-white py-3 rounded-2xl font-semibold hover:scale-105 transition duration-300"
        >
          Book Ride
        </button>
      </div>
    </div>
  );
}

export default UserHome;
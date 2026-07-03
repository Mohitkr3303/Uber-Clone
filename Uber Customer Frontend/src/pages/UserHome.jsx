import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { socket } from "../socket/socket.js";
import MapComponent from "../components/MapComponent.jsx";
import {
  FaMapPin,
  FaFlagCheckered,
  FaMotorcycle,
  FaUser,
  FaClock,
  FaWallet,
} from "react-icons/fa";
import { MdLocationOn, MdMyLocation } from "react-icons/md";
import { GiSteeringWheel } from "react-icons/gi";
import { cancelRideAPI } from "../service/rideApi.js";
import { useDispatch, useSelector } from "react-redux";

function UserHome() {
  const CustomerID = JSON.parse(sessionStorage.getItem("customer"))?._id;
  const [pickup, setPickup] = useState(null);
  const [destination, setDestination] = useState(null);
  const [driverLocation, setDriverLocation] = useState(null);
  const [rideStatus, setRideStatus] = useState("Idle");
  const [rideDetails, setRideDetails] = useState(null);
  const [estimatedFare, setEstimatedFare] = useState(null);
  const [isBooking, setIsBooking] = useState(false);
  const [showPickupMap, setShowPickupMap] = useState(false);
  const [showDestinationMap, setShowDestinationMap] = useState(false);
  const [pickupAddress, setPickupAddress] = useState("");
  const [destinationAddress, setDestinationAddress] = useState("");
  const [driverInfo, setDriverInfo] = useState(null);
  const [Msg, setMsg] = useState(null);
  const mapRef = useRef(null);
  const [chatMessages, setChatMessages] = useState([]);
  //const CustomerID = useSelector((state) => state.auth.customer?._id);

  // Get address from coordinates using reverse geocoding
  const getAddressFromCoords = async (lat, lng) => {
    try {
      const response = await axios.get(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
      );
      return (
        response.data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`
      );
    } catch (error) {
      console.error("Error getting address:", error);
      return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    }
  };

  // Calculate estimated fare
  const calculateFare = (pickupCoords, destCoords) => {
    if (!pickupCoords || !destCoords) return null;

    // Simple distance calculation (Haversine formula)
    const R = 6371; // Earth's radius in km
    const dLat = ((destCoords[0] - pickupCoords[0]) * Math.PI) / 180;
    const dLon = ((destCoords[1] - pickupCoords[1]) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((pickupCoords[0] * Math.PI) / 180) *
        Math.cos((destCoords[0] * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    // Fare calculation: base fare + per km rate
    const baseFare = 50;
    const perKmRate = 15;
    const totalFare = baseFare + distance * perKmRate;

    return {
      distance: distance.toFixed(2),
      fare: Math.round(totalFare),
      baseFare,
      perKmRate,
    };
  };

  // Update address when pickup changes
  useEffect(() => {
    if (pickup) {
      getAddressFromCoords(pickup[0], pickup[1]).then(setPickupAddress);
    }
  }, [pickup]);

  // Update address when destination changes
  useEffect(() => {
    if (destination) {
      getAddressFromCoords(destination[0], destination[1]).then(
        setDestinationAddress,
      );
    }
  }, [destination]);

  // Update estimated fare when both locations are set
  useEffect(() => {
    if (pickup && destination) {
      const fare = calculateFare(pickup, destination);
      setEstimatedFare(fare);
    } else {
      setEstimatedFare(null);
    }
  }, [pickup, destination]);

  // User Online
  useEffect(() => {
    if (CustomerID) {
      socket.emit("user:online", CustomerID);
    }
    return () => {
      socket.off("user:online");
    };
  }, [CustomerID]);

  // Book Ride
  const bookRide = async () => {
    if (!pickup || !destination) {
      alert("Please select both pickup and destination locations");
      return;
    }

    const data = {
      pickup: {
        address: pickupAddress,
        lat: pickup[0],
        lng: pickup[1],
      },
      destination: {
        address: destinationAddress,
        lat: destination[0],
        lng: destination[1],
      },
    };

    setIsBooking(true);
    setRideStatus("Searching for nearby drivers...");

    try {
      const response = await axios.post(
        "http://localhost:8000/api/v1/Rider/requestRider",
        data,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      setRideDetails(response.data.data);
      console.log(response.data);
    } catch (error) {
      console.log(error.response?.data || error.message);
      setRideStatus("Booking Failed");
      alert(
        error.response?.data?.message ||
          "Failed to book ride. Please try again.",
      );
      setTimeout(() => {
        setRideStatus("Idle");
      }, 3000);
    } finally {
      setIsBooking(false);
    }
  };

  // Cancel Ride
  const cancelRide = async () => {
    console.log("Testing ID: ", rideDetails);
    try {
      const response = await cancelRideAPI(rideDetails?._id);

      if (response.data) {
        setRideStatus("Ride Cancelled");
        setDriverLocation(null);
        setRideDetails(null);
        setTimeout(() => {
          setRideStatus("Idle");
        }, 2000);
      }
    } catch (error) {
      console.log("Error on Cancel Ride: ", error);
    }
  };

  // Socket Events
  useEffect(() => {
    socket.on("ride:accepted", (ride) => {
      setRideStatus("Driver Assigned");
      setRideDetails(ride);
      alert(`Driver ${ride.driver?.fullName || "has accepted"} your ride!`);
      socket.emit("join:ride", {
        rideId: ride._id,
      });
    });

    socket.on("driver:liveLocation", (location) => {
      setDriverLocation(location);
    });

    socket.on("no_drivers_available", () => {
      setRideStatus("No Drivers Available");
      setRideDetails(null);
      alert("No drivers are available right now. Please try again later.");
      setTimeout(() => setRideStatus("Idle"), 3000);
    });

    socket.on("ride:started", () => {
      setRideStatus("Ride Started");
      alert("Your ride has started! Enjoy your journey.");
    });

    socket.on("chat:message", (data) => {
      setChatMessages((prev) => [...prev, data]);
    });

    socket.on("rideCancelled", (data) => {
      setRideStatus("Ride Cancelled");
      setDriverLocation(null);
      setRideDetails(null);
      alert(
        "The driver cancelled your ride. We're finding you another driver.",
      );
      setTimeout(() => setRideStatus("Idle"), 3000);
    });

    socket.on("ride:completed", () => {
      setRideStatus("Ride Completed");
      alert("Ride completed! Thank you for riding with us.");
      setTimeout(() => {
        setPickup(null);
        setDestination(null);
        setDriverLocation(null);
        setRideDetails(null);
        setRideStatus("Idle");
      }, 3000);
    });

    return () => {
      socket.off("ride:accepted");
      socket.off("driver:liveLocation");
      socket.off("ride:started");
      socket.off("ride:completed");
      socket.off("no_drivers_available");
      socket.off("chat:message");
      socket.off("rideCancelled");
    };
  }, []);

  // Get status color
  const getStatusColor = () => {
    switch (rideStatus) {
      case "Searching for nearby drivers...":
        return "text-yellow-600";
      case "Driver Assigned":
        return "text-blue-600";
      case "Ride Started":
        return "text-green-600";
      case "Ride Completed":
        return "text-purple-600";
      case "Ride Cancelled":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  async function sendMsg() {
    if (!Msg?.trim() || !rideDetails) return;
    socket.emit("chat:message", {
      rideId: rideDetails._id,
      sender: "user",
      message: Msg,
    });
    setMsg("");
  }

  // Get status icon
  const getStatusIcon = () => {
    switch (rideStatus) {
      case "Searching for nearby drivers...":
        return <FaClock className="animate-spin" />;
      case "Driver Assigned":
        return <GiSteeringWheel />;
      case "Ride Started":
        return <FaMotorcycle />;
      case "Ride Completed":
        return <FaFlagCheckered />;
      default:
        return <MdLocationOn />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
            Ride Booking
          </h1>
          <p className="text-gray-500 mt-2">Book your ride in seconds</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left Column - Booking Form */}
          <div className="space-y-6">
            {/* User Info Card */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <FaUser className="text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Welcome back</p>
                  <p className="font-semibold text-gray-800">
                    {JSON.parse(localStorage.getItem("customer"))?.fullName ||
                      "Customer"}
                  </p>
                </div>
              </div>
            </div>

            {/* Pickup Location */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-green-500 to-green-600 px-6 py-4">
                <h2 className="text-white font-semibold flex items-center gap-2">
                  <FaMapPin /> Pickup Location
                </h2>
              </div>
              <div className="p-6">
                {pickupAddress && (
                  <div className="mb-4 p-3 bg-green-50 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">
                      Selected Address:
                    </p>
                    <p className="text-gray-800 font-medium">{pickupAddress}</p>
                  </div>
                )}
                <button
                  onClick={() => setShowPickupMap(!showPickupMap)}
                  className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <MdMyLocation />
                  {pickup ? "Change Pickup Location" : "Select Pickup Location"}
                </button>
                {showPickupMap && (
                  <div className="mt-4">
                    <MapComponent
                      position={pickup}
                      setPosition={setPickup}
                      height="300px"
                      onLocationFound={(loc) => {
                        setShowPickupMap(false);
                      }}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Destination Location */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-red-500 to-red-600 px-6 py-4">
                <h2 className="text-white font-semibold flex items-center gap-2">
                  <FaFlagCheckered /> Destination
                </h2>
              </div>
              <div className="p-6">
                {destinationAddress && (
                  <div className="mb-4 p-3 bg-red-50 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">
                      Selected Address:
                    </p>
                    <p className="text-gray-800 font-medium">
                      {destinationAddress}
                    </p>
                  </div>
                )}
                <button
                  onClick={() => setShowDestinationMap(!showDestinationMap)}
                  className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <MdMyLocation />
                  {destination ? "Change Destination" : "Select Destination"}
                </button>
                {showDestinationMap && (
                  <div className="mt-4">
                    <MapComponent
                      position={destination}
                      setPosition={setDestination}
                      height="300px"
                      onLocationFound={(loc) => {
                        setShowDestinationMap(false);
                      }}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Estimated Fare */}
            {estimatedFare && (
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl shadow-lg p-6 text-white">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold flex items-center gap-2">
                    <FaWallet /> Estimated Fare
                  </h3>
                  <p className="text-3xl font-bold">₹{estimatedFare.fare}</p>
                </div>
                <div className="text-sm opacity-90 space-y-1">
                  <p>Distance: {estimatedFare.distance} km</p>
                  <p>
                    Base fare: ₹{estimatedFare.baseFare} + ₹
                    {estimatedFare.perKmRate}/km
                  </p>
                </div>
              </div>
            )}

            {/* Book Ride Button */}
            <button
              onClick={bookRide}
              disabled={isBooking || !pickup || !destination}
              className="w-full bg-gradient-to-r from-gray-900 to-gray-800 text-white py-4 rounded-2xl font-semibold hover:from-gray-800 hover:to-gray-700 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 shadow-lg"
            >
              {isBooking ? (
                <span className="flex items-center justify-center gap-2">
                  <svg
                    className="animate-spin h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Booking...
                </span>
              ) : (
                "Book Ride"
              )}
            </button>

            {/* Cancel Ride Button */}
            {(rideStatus === "Driver Assigned" ||
              rideStatus === "Searching for nearby drivers...") && (
              <button
                onClick={cancelRide}
                className="w-full bg-red-600 text-white py-3 rounded-xl font-semibold hover:bg-red-700 transition-all duration-200"
              >
                Cancel Ride
              </button>
            )}
          </div>

          {/* Right Column - Status & Tracking */}
          <div className="space-y-6">
            {/* Ride Status Card */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800">Ride Status</h3>
                <div className={`flex items-center gap-2 ${getStatusColor()}`}>
                  {getStatusIcon()}
                  <span className="font-medium">{rideStatus}</span>
                </div>
              </div>

              {rideStatus !== "Idle" && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="relative">
                    <div className="flex justify-between">
                      <div className="text-center">
                        <div
                          className={`w-3 h-3 rounded-full ${rideStatus !== "Idle" ? "bg-green-500" : "bg-gray-300"} mx-auto mb-2`}
                        ></div>
                        <p className="text-xs text-gray-600">Requested</p>
                      </div>
                      <div className="text-center">
                        <div
                          className={`w-3 h-3 rounded-full ${rideStatus === "Driver Assigned" || rideStatus === "Ride Started" || rideStatus === "Ride Completed" ? "bg-blue-500" : "bg-gray-300"} mx-auto mb-2`}
                        ></div>
                        <p className="text-xs text-gray-600">Assigned</p>
                      </div>
                      <div className="text-center">
                        <div
                          className={`w-3 h-3 rounded-full ${rideStatus === "Ride Started" || rideStatus === "Ride Completed" ? "bg-purple-500" : "bg-gray-300"} mx-auto mb-2`}
                        ></div>
                        <p className="text-xs text-gray-600">Started</p>
                      </div>
                      <div className="text-center">
                        <div
                          className={`w-3 h-3 rounded-full ${rideStatus === "Ride Completed" ? "bg-green-500" : "bg-gray-300"} mx-auto mb-2`}
                        ></div>
                        <p className="text-xs text-gray-600">Completed</p>
                      </div>
                    </div>
                    <div className="absolute top-1 left-0 w-full h-0.5 bg-gray-200 -z-10"></div>
                    <div
                      className="absolute top-1 left-0 h-0.5 bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 transition-all duration-500 -z-10"
                      style={{
                        width:
                          rideStatus === "Driver Assigned"
                            ? "33%"
                            : rideStatus === "Ride Started"
                              ? "66%"
                              : rideStatus === "Ride Completed"
                                ? "100%"
                                : "0%",
                      }}
                    ></div>
                  </div>
                </div>
              )}
            </div>

            {/* Live Map Tracking */}
            {(pickup ||
              destination ||
              driverLocation ||
              rideDetails?.driver) && (
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden relative z-0">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-4">
                  <h2 className="text-white font-semibold flex items-center gap-2">
                    <FaMotorcycle /> Live Tracking
                  </h2>
                </div>
                <div className="p-6">
                  <MapComponent
                    pickup={pickup}
                    destination={destination}
                    driverLocation={driverLocation}
                    showRoute={true}
                    height="400px"
                  />
                </div>
              </div>
            )}

            {/* Ride Details — show as soon as a driver is assigned */}
            {rideDetails?.driver && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="font-semibold text-gray-800 mb-4">
                  Ride Details
                </h3>

                <div className="mt-5">
                  <h4 className="font-semibold mb-3">Chat</h4>

                  <div className="h-64 overflow-y-auto border rounded-lg p-3 bg-gray-50 mb-3">
                    {chatMessages.length === 0 ? (
                      <p className="text-gray-400 text-center mt-10">
                        No messages yet
                      </p>
                    ) : (
                      chatMessages.map((msg, index) => (
                        <div
                          key={msg._id || index}
                          className={`flex mb-2 ${
                            msg.sender === "user"
                              ? "justify-end"
                              : "justify-start"
                          }`}
                        >
                          <div
                            className={`px-4 py-2 rounded-xl max-w-[70%] ${
                              msg.sender === "user"
                                ? "bg-blue-600 text-white"
                                : "bg-gray-200 text-black"
                            }`}
                          >
                            <p>{msg.message}</p>

                            <p className="text-xs mt-1 opacity-70">
                              {msg.sender === "user" ? "You" : "Driver"}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="flex gap-2">
                    <textarea
                      value={Msg}
                      onChange={(e) => setMsg(e.target.value)}
                      rows={2}
                      className="flex-1 border rounded-lg p-2 outline-none resize-none"
                      placeholder="Type your message..."
                    />

                    <button
                      onClick={sendMsg}
                      className="px-5 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      Send
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-center mt-4">
                  <div className="space-y-2 text-sm">
                    <p>
                      <strong>Driver:</strong>{" "}
                      {driverLocation?.driverDetails?.fullName ||
                        rideDetails.driver?.fullName ||
                        "Assigning..."}
                    </p>
                    <p>
                      <strong>Ride OTP:</strong>{" "}
                      {rideDetails?.rideOTP || "Loading..."}
                    </p>
                    <p>
                      <strong>Plate Number:</strong>{" "}
                      {driverLocation?.driverDetails?.vehicleNumber ||
                        rideDetails.driver?.vehicleNumber ||
                        "Loading..."}
                    </p>
                    {!driverLocation && (
                      <p className="text-xs text-gray-400">
                        Waiting for driver's live location...
                      </p>
                    )}
                  </div>
                  <div>
                    <img
                      className="w-30 h-30 object-fill rounded-full border"
                      src={
                        driverLocation?.driverDetails?.selfie ||
                        rideDetails.driver?.selfie ||
                        "/default-avatar.png"
                      }
                      alt=""
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserHome;

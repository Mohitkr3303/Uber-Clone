import { useEffect, useState, useRef } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import { socket } from "../socket/socket.js";
import MapComponent from "../components/MapComponent.jsx";
import {
  FaMapPin,
  FaFlagCheckered,
  FaMotorcycle,
  FaUser,
  FaClock,
  FaWallet,
  FaStar,
  FaHistory,
  FaPhone,
  FaInfoCircle,
  FaCar,
} from "react-icons/fa";
import { 
  MdLocationOn, 
  MdMyLocation, 
  MdDirections, 
  MdCheckCircle,
  MdCancel,
  MdMessage,
  MdSend,
  MdPerson,
  MdDashboard,
} from "react-icons/md";
import { GiSteeringWheel } from "react-icons/gi";
import { cancelRideAPI, getActiveRideAPI } from "../service/rideApi.js";
import { useDispatch, useSelector } from "react-redux";

function UserHome() {
  // SweetAlert toast notification
  const showToast = (icon, title, timer = 3000) => {
    Swal.mixin({
      toast: true,
      position: "top-end",
      showConfirmButton: false,
      timer: timer,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.addEventListener("mouseenter", Swal.stopTimer);
        toast.addEventListener("mouseleave", Swal.resumeTimer);
      },
    }).fire({
      icon: icon,
      title: title,
    });
  };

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
  const [Msg, setMsg] = useState("");
  const mapRef = useRef(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [showChat, setShowChat] = useState(false);
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  // Reset all ride-related state
  function resetRideState() {
    setPickup(null);
    setDestination(null);
    setDriverLocation(null);
    setRideStatus("Idle");
    setRideDetails(null);
    setEstimatedFare(null);
    setPickupAddress("");
    setDestinationAddress("");
    setDriverInfo(null);
    setChatMessages([]);
    setMsg("");
    setShowChat(false);
    setShowPickupMap(false);
    setShowDestinationMap(false);
    // Don't reset CustomerID as it's the user's ID
  }

  // Get current location
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      showToast("warning", "Geolocation is not supported by your browser");
      return;
    }

    setIsGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const location = [latitude, longitude];
        setPickup(location);
        setShowPickupMap(false);
        setIsGettingLocation(false);
        
        // Get address from coordinates
        try {
          const address = await getAddressFromCoords(latitude, longitude);
          setPickupAddress(address);
        } catch (error) {
          console.error("Error getting address:", error);
        }
      },
      (error) => {
        console.error("Error getting location:", error);
        setIsGettingLocation(false);
        showToast("error", 
          error.code === 1
            ? "Please allow location access to use this feature"
            : "Failed to get your location. Please select manually."
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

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

    const R = 6371;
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

  // Restore an in-progress ride on mount/refresh - this page used to only
  // ever learn about a ride from live socket events fired while it happened
  // to be mounted, so reloading or navigating back mid-ride showed a blank
  // "Idle" state even though the ride was still active.
  useEffect(() => {
    const restoreActiveRide = async () => {
      try {
        const response = await getActiveRideAPI();
        const ride = response?.data;
        if (!ride || !ride._id) return;

        setRideDetails(ride);

        const statusMap = {
          searching: "Searching for nearby drivers...",
          accepted: "Driver Assigned",
          arriving: "Driver Assigned",
          onRide: "Ride Started",
        };
        setRideStatus(statusMap[ride.status] || "Idle");

        if (ride.route?.pickup?.location?.coordinates) {
          setPickup([
            ride.route.pickup.location.coordinates[1],
            ride.route.pickup.location.coordinates[0],
          ]);
          setPickupAddress(ride.route.pickup.address || "");
        }
        if (ride.route?.destination?.location?.coordinates) {
          setDestination([
            ride.route.destination.location.coordinates[1],
            ride.route.destination.location.coordinates[0],
          ]);
          setDestinationAddress(ride.route.destination.address || "");
        }

        socket.emit("join:ride", { rideId: ride._id });
      } catch (error) {
        console.error("Error restoring active ride:", error);
      }
    };

    if (CustomerID) restoreActiveRide();
  }, [CustomerID]);

  // Book Ride
  const bookRide = async () => {
    if (!pickup || !destination) {
      showToast("warning", "Please select both pickup and destination locations");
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
        "https://ride-app-backend-uydz.onrender.com/api/v1/Rider/requestRider",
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
      showToast("error", 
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
    const cancelId = rideDetails?._id || rideDetails?.RideDetailsData?._id
    try {
      const response = await cancelRideAPI(cancelId);

      if (response.data) {
        setRideStatus("Ride Cancelled");
        setDriverLocation(null);
        setRideDetails(null);
        setTimeout(() => {
          resetRideState();
          showToast("success", "Ride cancelled successfully");
        }, 2000);
      }
    } catch (error) {
      console.log("Error on Cancel Ride: ", error);
      showToast("error", "Failed to cancel ride. Please try again.");
    }
  };

  // Socket Events
  useEffect(() => {
    socket.on("ride:accepted", (ride) => {
      setRideStatus("Driver Assigned");
      setRideDetails(ride);
      showToast("success", `${ride.driver?.fullName}has accepted your ride!`);
      socket.emit("join:ride", {
        rideId: ride._id,
      });
    });

    socket.on("driver:notifyCancel", (data) => {
      showToast("warning", `Driver ${rideDetails?.driver?.fullName} cancelled your ride!`);
      console.log(data);
      setTimeout(() => {
        resetRideState();
        showToast("warning", "Driver cancelled the ride. You can book a new ride.");
      }, 2000);
    });

    socket.on("driver:liveLocation", (location) => {
      setDriverLocation(location);
    });

    socket.on("no_drivers_available", () => {
      setRideStatus("No Drivers Available");
      setRideDetails(null);
      showToast("warning", "No drivers are available right now. Please try again later.");
      setTimeout(() => {
        resetRideState();
      }, 3000);
    });

    socket.on("ride:started", () => {
      setRideStatus("Ride Started");
      showToast("success", "Your ride has started! Enjoy your journey.");
    });

    socket.on("chat:message", (data) => {
      setChatMessages((prev) => [...prev, data]);
    });

    socket.on("rideCancelled", (data) => {
      setRideStatus("Ride Cancelled");
      setDriverLocation(null);
      setRideDetails(null);
      showToast("warning", 
        "The driver cancelled your ride. We're finding you another driver.",
      );
      setTimeout(() => {
        resetRideState();
      }, 3000);
    });

    socket.on("ride:completed", () => {
      setRideStatus("Ride Completed");
      showToast("success", "Ride completed! Thank you for riding with us.");
      setTimeout(() => {
        resetRideState();
        showToast("success", "Ride completed successfully!");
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
      socket.off("driver:notifyCancel");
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

  // Get status badge
  const getStatusBadge = () => {
    switch (rideStatus) {
      case "Searching for nearby drivers...":
        return { label: "Searching", color: "bg-yellow-500" };
      case "Driver Assigned":
        return { label: "Driver Assigned", color: "bg-blue-500" };
      case "Ride Started":
        return { label: "On Ride", color: "bg-green-500" };
      case "Ride Completed":
        return { label: "Completed", color: "bg-purple-500" };
      case "Ride Cancelled":
        return { label: "Cancelled", color: "bg-red-500" };
      default:
        return { label: "Idle", color: "bg-gray-500" };
    }
  };

  const statusBadge = getStatusBadge();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-xl shadow-blue-100/50 p-6 md:p-8 border border-white/50">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-3 rounded-2xl shadow-lg shadow-blue-500/30">
                <FaMotorcycle className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                  Book a Ride
                </h1>
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-block w-2 h-2 rounded-full ${rideStatus === "Idle" ? "bg-green-400" : "bg-yellow-400"} animate-pulse`}
                  ></span>
                  <p className="text-slate-500 text-sm">
                    {rideStatus === "Idle"
                      ? "Ready to ride"
                      : `Status: ${statusBadge.label}`}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              {rideStatus !== "Idle" && (
                <div
                  className={`${statusBadge.color} text-white px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2`}
                >
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
                  {statusBadge.label}
                </div>
              )}
              <div className="bg-slate-100 px-4 py-2 rounded-full text-slate-600 text-sm font-medium flex items-center gap-2">
                <FaUser className="w-4 h-4" />
                {JSON.parse(sessionStorage.getItem("customer"))?.fullName ||
                  "Customer"}
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-100 hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500 text-sm font-medium">Status</p>
                <p
                  className={`text-2xl font-bold mt-1 ${rideStatus === "Idle" ? "text-green-600" : "text-blue-600"}`}
                >
                  {rideStatus === "Idle" ? "Available" : "On Ride"}
                </p>
              </div>
              <div className={`${rideStatus === "Idle" ? "bg-green-100" : "bg-blue-100"} p-3 rounded-xl`}>
                <MdDashboard className={`w-6 h-6 ${rideStatus === "Idle" ? "text-green-600" : "text-blue-600"}`} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-100 hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500 text-sm font-medium">
                  Distance
                </p>
                <p className="text-2xl font-bold text-slate-800 mt-1">
                  {estimatedFare ? `${estimatedFare.distance} km` : "0 km"}
                </p>
              </div>
              <div className="bg-indigo-100 p-3 rounded-xl">
                <MdDirections className="w-6 h-6 text-indigo-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-100 hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500 text-sm font-medium">
                  Estimated Fare
                </p>
                <p className="text-2xl font-bold text-blue-600 mt-1">
                  ₹{estimatedFare?.fare || 0}
                </p>
              </div>
              <div className="bg-blue-100 p-3 rounded-xl">
                <FaWallet className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-100 hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500 text-sm font-medium">Messages</p>
                <p className="text-2xl font-bold text-purple-600 mt-1">
                  {chatMessages.length}
                </p>
              </div>
              <div className="bg-purple-100 p-3 rounded-xl">
                <MdMessage className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Live Tracking Status */}
        {(rideStatus === "Driver Assigned" || rideStatus === "Ride Started") && (
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl p-4 border border-blue-100 animate-in slide-in-from-bottom-4 duration-300">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="bg-blue-500 p-2 rounded-xl animate-pulse">
                  <FaMotorcycle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-blue-900">
                    Live Tracking Active
                  </p>
                  <p className="text-xs text-blue-700">
                    Driver is on the way
                  </p>
                </div>
              </div>
              <div className="flex gap-4 text-sm flex-wrap">
                <div>
                  <span className="text-blue-700">Driver:</span>
                  <span className="font-bold text-blue-900 ml-1">
                    {driverLocation?.driverDetails?.fullName || 
                     rideDetails?.driver?.fullName || 
                     "Searching..."}
                  </span>
                </div>
                <div>
                  <span className="text-blue-700">Vehicle:</span>
                  <span className="font-bold text-blue-900 ml-1">
                    {driverLocation?.driverDetails?.vehicleNumber || 
                     rideDetails?.driver?.vehicleNumber || 
                     "N/A"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Booking Form */}
          <div className="lg:col-span-1 space-y-6">
            {/* Pickup Location */}
            <div className="bg-white rounded-3xl shadow-xl shadow-blue-100/50 border border-white/50 overflow-hidden">
              <div className="bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-4">
                <h2 className="text-white font-semibold flex items-center gap-2">
                  <FaMapPin /> Pickup Location
                </h2>
              </div>
              <div className="p-6">
                {pickupAddress ? (
                  <div className="mb-4 p-4 bg-green-50 rounded-2xl border border-green-100">
                    <p className="text-xs text-green-600 font-medium mb-1">📍 Selected Address</p>
                    <p className="text-gray-800 font-medium text-sm">{pickupAddress}</p>
                  </div>
                ) : (
                  <div className="mb-4 p-4 bg-gray-50 rounded-2xl border border-dashed border-gray-300 text-center">
                    <p className="text-gray-400 text-sm">No pickup location selected</p>
                  </div>
                )}
                
                {/* Use Current Location Button */}
                <button
                  onClick={getCurrentLocation}
                  disabled={isGettingLocation}
                  className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-blue-500/30 mb-3 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isGettingLocation ? (
                    <>
                      <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Getting Location...
                    </>
                  ) : (
                    <>
                      <MdMyLocation />
                      Use Current Location
                    </>
                  )}
                </button>

                <button
                  onClick={() => setShowPickupMap(!showPickupMap)}
                  className="w-full px-4 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-green-500/30"
                >
                  <MdMyLocation />
                  {pickup ? "Change Pickup Location" : "Select Pickup Location"}
                </button>
                
                {showPickupMap && (
                  <div className="mt-4 relative rounded-xl overflow-hidden border-2 border-green-200">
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
            <div className="bg-white rounded-3xl shadow-xl shadow-blue-100/50 border border-white/50 overflow-hidden">
              <div className="bg-gradient-to-r from-red-500 to-rose-600 px-6 py-4">
                <h2 className="text-white font-semibold flex items-center gap-2">
                  <FaFlagCheckered /> Destination
                </h2>
              </div>
              <div className="p-6">
                {destinationAddress ? (
                  <div className="mb-4 p-4 bg-red-50 rounded-2xl border border-red-100">
                    <p className="text-xs text-red-600 font-medium mb-1">📍 Selected Address</p>
                    <p className="text-gray-800 font-medium text-sm">{destinationAddress}</p>
                  </div>
                ) : (
                  <div className="mb-4 p-4 bg-gray-50 rounded-2xl border border-dashed border-gray-300 text-center">
                    <p className="text-gray-400 text-sm">No destination selected</p>
                  </div>
                )}
                <button
                  onClick={() => setShowDestinationMap(!showDestinationMap)}
                  className="w-full px-4 py-3 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-xl hover:from-red-600 hover:to-rose-700 transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-red-500/30"
                >
                  <MdMyLocation />
                  {destination ? "Change Destination" : "Select Destination"}
                </button>
                {showDestinationMap && (
                  <div className="mt-4 relative rounded-xl overflow-hidden border-2 border-red-200">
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

            {/* Fare Preview */}
            {estimatedFare && (
              <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl shadow-xl shadow-blue-500/30 p-6 text-white transform transition-all hover:scale-[1.02] duration-300">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold flex items-center gap-2 text-lg">
                    <FaWallet /> Fare Estimate
                  </h3>
                  <p className="text-4xl font-bold">₹{estimatedFare.fare}</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="opacity-80">Distance</span>
                    <span className="font-semibold">{estimatedFare.distance} km</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="opacity-80">Base Fare</span>
                    <span className="font-semibold">₹{estimatedFare.baseFare}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="opacity-80">Per km Rate</span>
                    <span className="font-semibold">₹{estimatedFare.perKmRate}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                onClick={bookRide}
                disabled={isBooking || !pickup || !destination}
                className="w-full bg-gradient-to-r from-gray-900 to-gray-800 text-white py-4 rounded-2xl font-semibold hover:from-gray-800 hover:to-gray-700 transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 shadow-xl shadow-gray-900/20 flex items-center justify-center gap-2 text-lg"
              >
                {isBooking ? (
                  <>
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Booking...
                  </>
                ) : (
                  <>
                    <FaMotorcycle />
                    Book Ride
                  </>
                )}
              </button>

              {(rideStatus === "Driver Assigned" || rideStatus === "Searching for nearby drivers...") && (
                <button
                  onClick={cancelRide}
                  className="w-full bg-gradient-to-r from-red-500 to-rose-600 text-white py-3 rounded-xl font-semibold hover:from-red-600 hover:to-rose-700 transition-all duration-200 shadow-lg shadow-red-500/30 flex items-center justify-center gap-2"
                >
                  <MdCancel />
                  Cancel Ride
                </button>
              )}
            </div>
          </div>

          {/* Right Column - Status & Tracking */}
          <div className="lg:col-span-2 space-y-6">
            {/* Ride Status Card */}
            <div className="bg-white rounded-3xl shadow-xl shadow-blue-100/50 p-6 border border-white/50">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-lg text-slate-800">Ride Status</h3>
                <div className={`flex items-center gap-2 ${getStatusColor()} font-medium`}>
                  {getStatusIcon()}
                  <span>{rideStatus}</span>
                </div>
              </div>

              {rideStatus !== "Idle" && rideStatus !== "No Drivers Available" && rideStatus !== "Booking Failed" && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="relative">
                    <div className="flex justify-between">
                      {["Requested", "Assigned", "Started", "Completed"].map((step, index) => (
                        <div key={step} className="text-center">
                          <div
                            className={`w-3 h-3 rounded-full mx-auto mb-2 transition-all duration-500 ${
                              (rideStatus === "Driver Assigned" && index <= 1) ||
                              (rideStatus === "Ride Started" && index <= 2) ||
                              (rideStatus === "Ride Completed" && index <= 3)
                                ? "bg-gradient-to-r from-blue-500 to-purple-500 scale-125 shadow-lg shadow-blue-500/50"
                                : rideStatus === "Searching for nearby drivers..." && index === 0
                                ? "bg-yellow-500 scale-125 shadow-lg shadow-yellow-500/50"
                                : "bg-gray-300"
                            }`}
                          ></div>
                          <p className="text-xs text-gray-600">{step}</p>
                        </div>
                      ))}
                    </div>
                    <div className="absolute top-1 left-0 w-full h-0.5 bg-gray-200 -z-10"></div>
                    <div
                      className="absolute top-1 left-0 h-0.5 bg-gradient-to-r from-blue-500 via-purple-500 to-green-500 transition-all duration-700 -z-10"
                      style={{
                        width:
                          rideStatus === "Searching for nearby drivers..."
                            ? "10%"
                            : rideStatus === "Driver Assigned"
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
            {(pickup || destination || driverLocation || rideDetails?.driver) && (
              <div className="bg-white rounded-3xl shadow-xl shadow-blue-100/50 overflow-hidden border border-white/50 relative z-0">
                <div className="bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-4">
                  <h2 className="text-white font-semibold flex items-center gap-2">
                    <FaMotorcycle /> Live Tracking
                  </h2>
                </div>
                <div className="p-4 relative">
                  <MapComponent
    pickup={pickup}
    destination={destination}
    driverLocation={driverLocation}
    rideStatus={rideStatus}
    showRoute={true}
    height="400px"
/>
                </div>
              </div>
            )}

            {/* Ride Details & Chat */}
            {rideDetails?.driver && (
              <div className="bg-white rounded-3xl shadow-xl shadow-blue-100/50 p-6 border border-white/50">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                    <FaInfoCircle className="text-blue-500" />
                    Ride Details
                  </h3>
                  <button
                    onClick={() => setShowChat(!showChat)}
                    className="bg-blue-100 hover:bg-blue-200 text-blue-700 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 flex items-center gap-2"
                  >
                    <MdMessage />
                    {showChat ? "Hide Chat" : "Show Chat"}
                  </button>
                </div>

                {/* Driver Info */}
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-4 mb-4">
                  <div className="flex items-center gap-4">
                    <img
                      className="w-16 h-16 object-cover rounded-full border-2 border-blue-500"
                      src={
                        driverLocation?.driverDetails?.selfie ||
                        rideDetails.driver?.selfie ||
                        "/default-avatar.png"
                      }
                      alt="Driver"
                    />
                    <div className="flex-1">
                      <p className="font-semibold text-slate-800">
                        {driverLocation?.driverDetails?.fullName ||
                          rideDetails.driver?.fullName ||
                          "Assigning..."}
                      </p>
                      <p className="text-sm text-slate-500 flex items-center gap-2">
                        <FaCar className="w-4 h-4" /><strong>Plate Number:</strong>
                        {driverLocation?.driverDetails?.vehicleNumber ||
                          rideDetails.driver?.vehicleNumber ||
                          "Loading..."}
                      </p>
                      <p className="text-sm text-slate-500 flex items-center gap-2">
                        <FaClock className="w-4 h-4" />
                        <strong>Ride OTP:</strong> {rideDetails?.rideOTP || "Loading..."}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full font-medium">
                        Active
                      </span>
                    </div>
                  </div>
                </div>

                {/* Chat Section */}
                {showChat && (
                  <div className="animate-in slide-in-from-bottom-4 duration-300">
                    <div className="bg-slate-50 rounded-2xl p-4 h-64 overflow-y-auto mb-4 space-y-3">
                      {chatMessages.length === 0 ? (
                        <div className="text-center text-slate-400 text-sm py-10">
                          <MdMessage className="w-10 h-10 mx-auto mb-2 opacity-30" />
                          No messages yet
                        </div>
                      ) : (
                        chatMessages.map((msg, index) => (
                          <div
                            key={msg._id || index}
                            className={`flex ${
                              msg.sender === "user" ? "justify-end" : "justify-start"
                            }`}
                          >
                            <div
                              className={`max-w-[80%] px-4 py-2.5 rounded-2xl ${
                                msg.sender === "user"
                                  ? "bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/30"
                                  : "bg-white text-slate-800 shadow-md border border-slate-100"
                              }`}
                            >
                              <p className="text-sm break-words">{msg.message}</p>
                              <span className="text-[10px] opacity-70 mt-1 block">
                                {msg.sender === "user" ? "You" : "Driver"}
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={Msg}
                        onChange={(e) => setMsg(e.target.value)}
                        onKeyPress={(e) => e.key === "Enter" && sendMsg()}
                        placeholder="Type a message..."
                        className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                      />
                      <button
                        onClick={sendMsg}
                        disabled={!Msg.trim()}
                        className="bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-5 py-2.5 rounded-xl transition-all duration-200 shadow-lg shadow-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        <MdSend className="w-4 h-4" />
                        <span className="hidden sm:inline">Send</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserHome;
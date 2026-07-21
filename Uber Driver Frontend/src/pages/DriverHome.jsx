import { useEffect, useState, useRef } from "react";
import { socket } from "../socket/socket";
import RideRequestCard from "../components/RideRequestCard";
import {
  MapPinIcon,
  WifiIcon,
  CarIcon,
  MessageSquareIcon,
  SendIcon,
  XIcon,
  CheckCircleIcon,
  NavigationIcon,
  UsersIcon,
  ClockIcon,
  StarIcon,
  WalletIcon,
  HistoryIcon,
  PlayIcon,
  StopCircleIcon,
  AlertCircleIcon,
  ActivityIcon,
  SatelliteIcon,
  DollarSignIcon,
  TrendingUpIcon,
  AwardIcon,
  CalendarIcon,
  RefreshCwIcon,
} from "lucide-react";
import axios from "axios";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
} from "react-leaflet";

import L from "leaflet";
import { ChangeMapView } from "../components/ChangeMapView";
import { useRoute } from "../components/useRoute";
const pickupIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const destinationIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const driverIcon = L.divIcon({
  className: "",
  html: `<div style="background:#2563eb;width:34px;height:34px;border-radius:50%;
    display:flex;align-items:center;justify-content:center;font-size:18px;
    box-shadow:0 2px 6px rgba(0,0,0,0.4);border:2px solid white;">🚗</div>`,
  iconSize: [34, 34],
  iconAnchor: [17, 17],
});

function DriverHome() {
  const driver = JSON.parse(sessionStorage.getItem("driver") || "{}");
  const DriverID = driver?._id;
  const [Msg, setMsg] = useState("");
  const [rideData, setRideData] = useState(null);
  const [liveLocation, setLiveLocation] = useState(null);
  const [isOnline, setIsOnline] = useState(true);
  const [earnings, setEarnings] = useState(null);
  const [rideHistory, setRideHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [speed, setSpeed] = useState(0);
  const [accuracy, setAccuracy] = useState(null);
  const [availableRides, setAvailableRides] = useState([]);
  const [fetchingRides, setFetchingRides] = useState(false);

  const trackingIntervalRef = useRef(null);
  const locationWatchRef = useRef(null);
  const startTimeRef = useRef(null);
  const previousLocationRef = useRef(null);
  const currentRideRef = useRef(null);
  const trackingActiveRef = useRef(false);
  const [rideRequest, setRideRequest] = useState(null);
  const [showModal, setShowModal] = useState(true);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpInput, setOtpInput] = useState("");
  const [otpError, setOtpError] = useState("");

  const [currentRide, setCurrentRide] = useState(
    () => loadRideSession()?.currentRide || null,
  );
  const [rideStatus, setRideStatus] = useState(
    () => loadRideSession()?.rideStatus || "idle",
  );
  const [trackingActive, setTrackingActive] = useState(
    () => loadRideSession()?.trackingActive || false,
  );
  const [ridePath, setRidePath] = useState(
    () => loadRideSession()?.ridePath || [],
  );
  const [distanceTraveled, setDistanceTraveled] = useState(
    () => loadRideSession()?.distanceTraveled || 0,
  );
  const [pickup, setPickup] = useState(() => loadRideSession()?.pickup || null);
  const [destination, setDestination] = useState(
    () => loadRideSession()?.destination || null,
  );
  const [chatMessages, setChatMessages] = useState(
    () => loadRideSession()?.chatMessages || [],
  );
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [ratingData, setRatingData] = useState({ rating: 0, feedback: "" });
  const [ratingSubmitted, setRatingSubmitted] = useState(false);

  const [duration, setDuration] = useState(() => {
    const s = loadRideSession();
    if (s?.startTime && s?.rideStatus === "onRide") {
      return Math.floor((Date.now() - s.startTime) / 1000);
    }
    return 0;
  });

  useEffect(() => {
    const s = loadRideSession();
    if (s?.startTime) startTimeRef.current = s.startTime;
  }, []);

  useEffect(() => {
    if (currentRide) {
      saveRideSession({
        currentRide,
        rideStatus,
        trackingActive,
        ridePath,
        distanceTraveled,
        pickup,
        destination,
        chatMessages,
        startTime: startTimeRef.current,
      });
    } else {
      clearRideSession();
    }
  }, [
    currentRide,
    rideStatus,
    trackingActive,
    ridePath,
    distanceTraveled,
    pickup,
    destination,
    chatMessages,
  ]);

  const RIDE_SESSION_KEY = `driver_ride_session_${DriverID}`;

  function loadRideSession() {
    try {
      const raw = sessionStorage.getItem(RIDE_SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveRideSession(session) {
    try {
      sessionStorage.setItem(RIDE_SESSION_KEY, JSON.stringify(session));
    } catch {}
  }

  function clearRideSession() {
    sessionStorage.removeItem(RIDE_SESSION_KEY);
  }

  delete L.Icon.Default.prototype._getIconUrl;

  L.Icon.Default.mergeOptions({
    iconRetinaUrl:
      "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  });

  const pathCoordinates = ridePath.map((point) => [point.lat, point.lng]);

  const navTarget =
    rideStatus === "accepted"
      ? pickup
      : rideStatus === "onRide"
        ? destination
        : null;

  const currentPos = liveLocation ? [liveLocation.lat, liveLocation.lng] : null;

  const { routeCoords, distanceKm, durationMin } = useRoute(
    currentPos,
    navTarget,
  );

  const driverData = JSON.parse(sessionStorage.getItem("driver") || "{}");

  // Calculate distance between two coordinates
  function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  useEffect(() => {
    currentRideRef.current = currentRide;
    trackingActiveRef.current = trackingActive;
  }, [currentRide, trackingActive]);

  // API Calls
  const fetchAvailableRides = async () => {
    try {
      setFetchingRides(true);
      const response = await axios.get(
        `https://ride-app-backend-uydz.onrender.com/api/v1/driver/availableRides`,
        { withCredentials: true },
      );
      if (response.data.statusCode === 200) {
        setAvailableRides(response.data.data);
        // If there are available rides, show the first one
        if (response.data.data.length > 0 && !rideData) {
          setRideData(response.data.data[0]);
        }
      }
    } catch (error) {
      console.error("Error fetching available rides:", error);
    } finally {
      setFetchingRides(false);
    }
  };

  const fetchEarnings = async () => {
    try {
      const response = await axios.post(
        "https://ride-app-backend-uydz.onrender.com/api/v1/driver/earnings",
        { driverId: DriverID },
        { withCredentials: true },
      );
      if (response.data.statusCode === 200) {
        setEarnings(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching earnings:", error);
    }
  };

  const fetchRideHistory = async () => {
    try {
      const response = await axios.post(
        "https://ride-app-backend-uydz.onrender.com/api/v1/driver/ride-history",
        { driverId: DriverID },
        { withCredentials: true },
      );
      if (response.data.statusCode === 200) {
        setRideHistory(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching ride history:", error);
    }
  };

  const submitRatingToAPI = async (rideId, rating, feedback) => {
    try {
      const response = await axios.patch(
        `https://ride-app-backend-uydz.onrender.com/api/v1/Rider/rate-driver/${rideId}`,
        { rating, feedback },
        { withCredentials: true },
      );
      if (
        response.data.statusCode === 200 ||
        response.data.statusCode === 201
      ) {
        return true;
      }
    } catch (error) {
      setShowRatingModal(false);
      console.error("Error submitting rating:", error);
      alert(error?.response?.data?.message || "Failed to submit rating");
      return false;
    }
  };

  // Socket event handlers
  useEffect(() => {
    // Start watching location
    locationWatchRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          speed: position.coords.speed,
          timestamp: position.timestamp,
        };

        setLiveLocation(coords);
        setAccuracy(position.coords.accuracy);
        setSpeed(position.coords.speed || 0);

        if (previousLocationRef.current) {
          const dist = calculateDistance(
            previousLocationRef.current.lat,
            previousLocationRef.current.lng,
            coords.lat,
            coords.lng,
          );

          if (dist > 0.001) {
            setDistanceTraveled((prev) => prev + dist);
            setRidePath((prev) => [...prev, coords]);
          }
        }

        previousLocationRef.current = coords;

        // ALWAYS CHECK THE REFS
        if (currentRideRef.current && trackingActiveRef.current) {
          console.log("Sending Location", {
            rideId: currentRideRef.current._id,
            lat: coords.lat,
            lng: coords.lng,
          });

          socket.emit("driver:location", {
            rideId: currentRideRef.current._id,
            DriverID,
            lat: coords.lat,
            lng: coords.lng,
            speed: coords.speed || 0,
            accuracy: coords.accuracy,
          });
        }
      },
      (error) => {
        console.log(error);
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      },
    );

    socket.on("connect", () => {
      console.log("Socket Connected:", socket.id);
    });

    socket.emit("driver:online", DriverID);

    // Listen for new ride requests via socket
    socket.on("newRideRequest", (data) => {
      setPickup([
        data.pickup.location.coordinates[1],
        data.pickup.location.coordinates[0],
      ]);
      setDestination([
        data.destination.location.coordinates[1],
        data.destination.location.coordinates[0],
      ]);
      setRideData(data);
      setShowModal(true);
      setAvailableRides((prev) => {
        const exists = prev.some((ride) => ride._id === data._id);
        if (!exists) return [data, ...prev];
        return prev;
      });
    });

    // Listen for chat messages
    socket.on("chat:message", (data) => {
      console.log("Chat message received:", data);
      setChatMessages((prev) => [...prev, data]);
    });

    // Listen for rider's location
    socket.on("rider:location", (data) => {
      console.log("Rider location:", data);
    });


    // Listen for rider's location
    socket.on("ride:cancelled", (data) => {
      console.log("Rider Cancel RIde:", data);
    });

    socket.on("ride:completed", () => {
      setRideStatus("Ride Completed");
      setShowRatingModal(true); // add this
      setTimeout(() => {
        setPickup(null);
        setDestination(null);
        setDriverLocation(null);
        // don't clear rideDetails yet — the modal needs rideDetails._id
        setRideStatus("Idle");
      }, 3000);
    });

    // Initial fetch
    fetchAvailableRides();

    return () => {
      if (locationWatchRef.current) {
        navigator.geolocation.clearWatch(locationWatchRef.current);
      }
      if (trackingIntervalRef.current) {
        clearInterval(trackingIntervalRef.current);
      }
      socket.off("newRideRequest");
      socket.off("ride:accepted");
      socket.off("ride:started");
      socket.off("ride:completed");
      socket.off("ride:cancelled");
      socket.off("chat:message");
      socket.off("rider:location");
    };
  }, [DriverID]);

  // Update duration timer
  useEffect(() => {
    if (rideStatus === "onRide" && startTimeRef.current) {
      const timer = setInterval(() => {
        setDuration(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [rideStatus]);

  // Fetch data on mount
  useEffect(() => {
    if (DriverID) {
      fetchEarnings();
      fetchRideHistory();
    }
  }, [DriverID]);

  // Handle accept ride
  async function handleAccept(rideId) {
    try {
      const response = await axios.post(
        "https://ride-app-backend-uydz.onrender.com/api/v1/driver/acceptRide",
        { rideId, driverId: DriverID },
        { withCredentials: true },
      );

      const ride = response.data.data;

      console.log("Ride Data: ", ride);
      setCurrentRide(ride);
      setTrackingActive(true);
      setRideStatus("accepted");
      setShowModal(false);
      setRideRequest(null);

      console.log("Clicked");

      socket.emit("join:ride", { rideId: ride._id });
      socket.emit("driver:notifyAccept", { rideId: ride._id });
    } catch (error) {
      console.log(error);
    }
  }

  // Handle reject ride
  async function handleReject(rideId) {
    try {
      const response = await axios.post(
        "https://ride-app-backend-uydz.onrender.com/api/v1/driver/rejectRide",
        { rideId, driverId: DriverID },
        { withCredentials: true },
      );

      const noDriversAvailable = response.data?.data?.noDriversAvailable;
      socket.emit("driver:rideRejected", { rideId, noDriversAvailable });

      setAvailableRides((prev) => {
        const remaining = prev.filter((r) => r._id !== rideId);
        // promote the next available ride, if any
        if (remaining.length > 0) {
          setRideData(remaining[0]);
          setShowModal(true);
        } else {
          setRideData(null);
          setShowModal(true); // reset so future rides render
        }
        return remaining;
      });

      setRideRequest(null);
      setRideStatus("idle");
    } catch (error) {
      console.log(error);
    }
  }

  async function cancelRide() { 
    if (!currentRide) return;
    if (!window.confirm("Are you sure you want to cancel this ride?")) return;

    try {
      await axios.post(
        "https://ride-app-backend-uydz.onrender.com/api/v1/driver/cancelRide",
        { rideId: currentRide._id, driverId: DriverID },
        { withCredentials: true },
      );

      socket.emit("driver:notifyCancel", { rideId: currentRide._id });

      setCurrentRide(null);
      setRideStatus("idle");
      setTrackingActive(false);
      setPickup(null);
      setDestination(null);
      setRidePath([]);
      setDistanceTraveled(0);
      setDuration(0);
      fetchAvailableRides();
    } catch (error) {
      alert(error?.response?.data?.message || "Failed to cancel ride");
    }
  }

  // Send chat message
  function sendMsg() {
    if (!Msg.trim() || !currentRide) return;
    socket.emit("chat:message", {
      rideId: currentRide._id,
      sender: "driver",
      message: Msg,
    });
    setMsg("");
  }

  // Toggle online status
  function toggleOnlineStatus() {
    setIsOnline(!isOnline);
    if (!isOnline) {
      socket.emit("driver:online", DriverID);
      fetchAvailableRides();
      alert("You are now online and available for rides");
    } else {
      socket.emit("driver:offline", DriverID);
      setRideData(null);
      setAvailableRides([]);
      alert("You are now offline");
    }
  }

  function startRide() {
    setOtpError("");
    setOtpInput("");
    setShowOtpModal(true);
  }

  async function verifyOtpAndStart() {
    if (!otpInput.trim()) {
      setOtpError("Please enter the OTP");
      return;
    }
    try {
      setLoading(true);
      const response = await axios.post(
        "https://ride-app-backend-uydz.onrender.com/api/v1/driver/startRide",
        { rideId: currentRide._id, otp: otpInput.trim() },
        { withCredentials: true },
      );

      if (response.data.statusCode === 200) {
        setRideStatus("onRide");
        startTimeRef.current = Date.now();
        setShowOtpModal(false);
        socket.emit("driver:rideStarted", { rideId: currentRide._id });
      }
    } catch (error) {
      setOtpError(error?.response?.data?.message || "Invalid OTP, try again");
    } finally {
      setLoading(false);
    }
  }

  async function endRide() {
    if (!currentRide) return;
    try {
      setLoading(true);
      const response = await axios.post(
        "https://ride-app-backend-uydz.onrender.com/api/v1/driver/endRide",
        { rideId: currentRide._id },
        { withCredentials: true },
      );

      if (response.data.statusCode === 200) {
        setRideStatus("completed");
        socket.emit("driver:rideCompleted", { rideId: currentRide._id });
        setShowRatingModal(true);
      }
    } catch (error) {
      alert(error?.response?.data?.message || "Failed to end ride");
    } finally {
      setLoading(false);
    }
  }

  // Submit rating - Now uses the API controller
  async function submitRating() {
    if (ratingData.rating === 0) {
      alert("Please select a rating");
      return;
    }

    const success = await submitRatingToAPI(
      currentRide?._id,
      ratingData.rating,
      ratingData.feedback,
    );

    if (success) {
      setRatingData({
        rating: 0,
        feedback: "",
      });

      setRatingSubmitted(false);
      setShowRatingModal(false);

      setCurrentRide(null);
      setRideStatus("idle");
      setTrackingActive(false);
      setRidePath([]);
      setDistanceTraveled(0);
      setDuration(0);
      setPickup(null);
      setDestination(null);
      setChatMessages([]);

      clearRideSession();

      fetchAvailableRides();
    }
  }

  // Get ride status badge
  function getRideStatusBadge() {
    switch (rideStatus) {
      case "accepted":
        return { label: "Accepted", color: "bg-blue-500" };
      case "onRide":
        return { label: "On Ride", color: "bg-green-500" };
      case "completed":
        return { label: "Completed", color: "bg-purple-500" };
      default:
        return { label: "Idle", color: "bg-gray-500" };
    }
  }

  const statusBadge = getRideStatusBadge();

  // Format duration
  function formatDuration(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  }

  // Format distance
  function formatDistance(km) {
    if (km < 1) {
      return `${Math.round(km * 1000)}m`;
    }
    return `${km.toFixed(2)}km`;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-xl shadow-blue-100/50 p-6 md:p-8 border border-white/50">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-3 rounded-2xl shadow-lg shadow-blue-500/30">
                <CarIcon className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                  Driver Dashboard
                </h1>
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-block w-2 h-2 rounded-full ${rideStatus === "idle" ? "bg-green-400" : "bg-yellow-400"} animate-pulse`}
                  ></span>
                  <p className="text-slate-500 text-sm">
                    {rideStatus === "idle"
                      ? "Available"
                      : `Status: ${statusBadge.label}`}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              {rideStatus !== "idle" && (
                <div
                  className={`${statusBadge.color} text-white px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2`}
                >
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
                  {statusBadge.label}
                </div>
              )}
              <button
                onClick={toggleOnlineStatus}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-medium transition-all duration-300 ${
                  isOnline
                    ? "bg-green-500 hover:bg-green-600 text-white shadow-lg shadow-green-500/30"
                    : "bg-slate-300 hover:bg-slate-400 text-slate-700"
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse"></span>
                {isOnline ? "Online" : "Offline"}
              </button>
              <button
                onClick={fetchAvailableRides}
                disabled={fetchingRides}
                className="bg-blue-100 hover:bg-blue-200 text-blue-700 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 flex items-center gap-2"
              >
                <RefreshCwIcon
                  className={`w-4 h-4 ${fetchingRides ? "animate-spin" : ""}`}
                />
                Refresh
              </button>
              <div className="bg-slate-100 px-4 py-2 rounded-full text-slate-600 text-sm font-medium flex items-center gap-2">
                <UsersIcon className="w-4 h-4" />
                ID: {DriverID.slice(-6)}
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
                  className={`text-2xl font-bold mt-1 ${isOnline ? "text-green-600" : "text-red-600"}`}
                >
                  {isOnline ? "Online" : "Offline"}
                </p>
              </div>
              <div
                className={`${isOnline ? "bg-green-100" : "bg-red-100"} p-3 rounded-xl`}
              >
                <WifiIcon
                  className={`w-6 h-6 ${isOnline ? "text-green-600" : "text-red-600"}`}
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-100 hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500 text-sm font-medium">
                  Current Ride
                </p>
                <p className="text-2xl font-bold text-slate-800 mt-1">
                  {currentRide ? "Active" : "No Ride"}
                </p>
              </div>
              <div className="bg-indigo-100 p-3 rounded-xl">
                <CarIcon className="w-6 h-6 text-indigo-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-100 hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500 text-sm font-medium">
                  Available Rides
                </p>
                <p className="text-2xl font-bold text-blue-600 mt-1">
                  {availableRides.length}
                </p>
              </div>
              <div className="bg-blue-100 p-3 rounded-xl">
                <NavigationIcon className="w-6 h-6 text-blue-600" />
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
                <MessageSquareIcon className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Live Tracking Status */}
        {(rideStatus === "accepted" || rideStatus === "onRide") && (
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl p-4 border border-blue-100 animate-in slide-in-from-bottom-4 duration-300">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="bg-blue-500 p-2 rounded-xl animate-pulse">
                  <ActivityIcon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-blue-900">
                    Live Tracking Active
                  </p>
                  <p className="text-xs text-blue-700">
                    Accuracy: {accuracy ? `${Math.round(accuracy)}m` : "N/A"} •
                    Speed: {speed ? `${Math.round(speed * 3.6)}km/h` : "0km/h"}
                  </p>
                </div>
              </div>
              <div className="flex gap-4 text-sm flex-wrap">
                <div>
                  <span className="text-blue-700">Distance:</span>
                  <span className="font-bold text-blue-900 ml-1">
                    {formatDistance(distanceTraveled)}
                  </span>
                </div>
                <div>
                  <span className="text-blue-700">Duration:</span>
                  <span className="font-bold text-blue-900 ml-1">
                    {formatDuration(duration)}
                  </span>
                </div>
                {ridePath.length > 0 && (
                  <div>
                    <span className="text-blue-700">Points:</span>
                    <span className="font-bold text-blue-900 ml-1">
                      {ridePath.length}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Main Grid: Chat + Ride Request + Ride Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chat Section */}
          <div className="lg:col-span-1 bg-white rounded-3xl shadow-xl shadow-blue-100/50 p-6 border border-white/50">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-2 rounded-xl">
                <MessageSquareIcon className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-bold text-slate-800">Live Chat</h2>
              {currentRide && (
                <span className="ml-auto text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full font-medium">
                  Active Ride
                </span>
              )}
            </div>

            {/* Chat Messages */}
            <div className="bg-slate-50 rounded-2xl p-4 h-64 overflow-y-auto mb-4 space-y-3">
              {chatMessages.length === 0 ? (
                <div className="text-center text-slate-400 text-sm py-10">
                  <MessageSquareIcon className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  No messages yet
                </div>
              ) : (
                chatMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${
                      msg.sender === "driver" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[80%] px-4 py-2.5 rounded-2xl ${
                        msg.sender === "driver"
                          ? "bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/30"
                          : "bg-white text-slate-800 shadow-md border border-slate-100"
                      }`}
                    >
                      <p className="text-sm break-words">{msg.message}</p>
                      <span className="text-[10px] opacity-70 mt-1 block">
                        {msg.sender === "driver" ? "You" : "Rider"}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Chat Input */}
            <div className="flex gap-2">
              <input
                type="text"
                value={Msg}
                onChange={(e) => setMsg(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && sendMsg()}
                placeholder={
                  currentRide ? "Type a message..." : "No active ride"
                }
                disabled={!currentRide}
                className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <button
                onClick={sendMsg}
                disabled={!currentRide || !Msg.trim()}
                className="bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-5 py-2.5 rounded-xl transition-all duration-200 shadow-lg shadow-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-blue-500 disabled:hover:to-blue-600 flex items-center gap-2"
              >
                <SendIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </div>
          </div>

          {/* Ride Request & Controls Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Ride Request Section */}
            <div className="bg-white rounded-3xl shadow-xl shadow-blue-100/50 p-6 border border-white/50">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="bg-gradient-to-br from-orange-500 to-red-500 p-2 rounded-xl">
                    <NavigationIcon className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-800">
                    Ride Requests
                  </h2>
                  {availableRides.length > 0 && (
                    <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                      {availableRides.length} available
                    </span>
                  )}
                </div>
                {rideData && (
                  <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1.5 animate-pulse">
                    <ClockIcon className="w-3.5 h-3.5" />
                    New Request
                  </span>
                )}
              </div>

              {!rideData ? (
                <div className="text-center py-16">
                  <div className="bg-slate-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CarIcon className="w-10 h-10 text-slate-300" />
                  </div>
                  <p className="text-slate-500 text-lg font-medium">
                    {isOnline
                      ? "No ride requests available"
                      : "You are offline"}
                  </p>
                  <p className="text-slate-400 text-sm mt-1">
                    {isOnline
                      ? "You'll see incoming requests here"
                      : "Go online to receive ride requests"}
                  </p>
                  {availableRides.length === 0 && isOnline && (
                    <button
                      onClick={fetchAvailableRides}
                      disabled={fetchingRides}
                      className="mt-4 text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center gap-2 mx-auto"
                    >
                      <RefreshCwIcon
                        className={`w-4 h-4 ${fetchingRides ? "animate-spin" : ""}`}
                      />
                      Check for available rides
                    </button>
                  )}
                </div>
              ) : (
                <div className="bg-gradient-to-br from-yellow-50/80 to-orange-50/80 rounded-2xl p-1 border-2 border-yellow-200/50 animate-in slide-in-from-bottom-4 duration-300">
                  <div className="bg-white rounded-xl p-6">
                    {showModal && (
                      <RideRequestCard
                        ride={rideData}
                        onAccept={handleAccept}
                        onReject={handleReject}
                      />
                    )}
                    {availableRides.length > 1 && (
                      <p className="text-xs text-slate-400 mt-3 text-center">
                        {availableRides.length - 1} more ride
                        {availableRides.length - 1 > 1 ? "s" : ""} available
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Current Ride Controls */}
            {currentRide && rideStatus !== "completed" && (
              <div className="bg-white rounded-3xl shadow-xl shadow-blue-100/50 p-6 border border-white/50 animate-in slide-in-from-bottom-4 duration-300">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-2 rounded-xl">
                    <CarIcon className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-800">
                    Ride Controls
                  </h2>
                  {trackingActive && (
                    <span className="ml-auto text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full font-medium flex items-center gap-1">
                      <ActivityIcon className="w-3 h-3 animate-pulse" />
                      Tracking
                    </span>
                  )}
                </div>

                <div className="bg-blue-50 rounded-2xl p-4 mb-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-slate-500">Ride ID</p>
                      <p className="font-medium text-slate-800">
                        {currentRide._id?.slice(-8)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Status</p>
                      <p
                        className={`font-medium ${rideStatus === "onRide" ? "text-green-600" : "text-blue-600"}`}
                      >
                        {rideStatus.charAt(0).toUpperCase() +
                          rideStatus.slice(1)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Fare</p>
                      <p className="font-medium text-slate-800">
                        ₹
                        {currentRide.fare?.totalFare ||
                          currentRide.fare ||
                          "N/A"}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Pickup</p>
                      <p className="font-medium text-slate-800 text-sm truncate">
                        {currentRide.pickup?.address || "N/A"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  {rideStatus === "accepted" && (
                    <>
                      <button
                        onClick={startRide}
                        disabled={loading}
                        className="flex-1 bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white py-3 rounded-xl font-medium shadow-lg shadow-green-500/30 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <PlayIcon className="w-5 h-5" />
                        Start Ride
                      </button>
                      <button
                        onClick={cancelRide}
                        className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 py-3 rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2"
                      >
                        <XIcon className="w-5 h-5" />
                        Cancel
                      </button>
                    </>
                  )}
                  {rideStatus === "onRide" && (
                    <button
                      onClick={endRide}
                      disabled={loading}
                      className="w-full bg-gradient-to-br from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white py-3 rounded-xl font-medium shadow-lg shadow-purple-500/30 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <StopCircleIcon className="w-5 h-5" />
                      End Ride
                    </button>
                  )}
                </div>
              </div>
            )}

            {navTarget && distanceKm != null && (
              <div className="bg-orange-50 rounded-2xl p-3 mt-2 flex items-center justify-between text-sm">
                <span className="text-orange-700 font-medium">
                  {rideStatus === "accepted" ? "To pickup" : "To destination"}
                </span>
                <span className="text-orange-900 font-bold">
                  {distanceKm.toFixed(1)} km • {Math.round(durationMin)} min
                </span>
              </div>
            )}

            {liveLocation && (
              <div className="bg-white rounded-3xl shadow-xl p-5 relative z-0">
                <h2 className="text-xl font-bold mb-4">Driver Live Tracking</h2>

                <MapContainer
                  center={
                    pickup
                      ? pickup
                      : liveLocation
                        ? [liveLocation.lat, liveLocation.lng]
                        : [28.6139, 77.209]
                  }
                  zoom={17}
                  style={{
                    height: "450px",
                    width: "100%",
                    borderRadius: "20px",
                  }}
                >
                  <TileLayer
                    attribution="OpenStreetMap"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  {pickup && (
                    <Marker position={pickup} icon={pickupIcon}>
                      <Popup>Pickup Location</Popup>
                    </Marker>
                  )}

                  {destination && (
                    <Marker position={destination} icon={destinationIcon}>
                      <Popup>Destination</Popup>
                    </Marker>
                  )}

                  <Marker
                    position={[liveLocation.lat, liveLocation.lng]}
                    icon={driverIcon}
                  >
                    <Popup>You (Driver)</Popup>
                  </Marker>

                  <ChangeMapView
                    center={
                      pickup ? pickup : [liveLocation.lat, liveLocation.lng]
                    }
                  />

                  {/* Actual traveled path, not a straight line */}
                  {pathCoordinates.length > 1 && (
                    <Polyline
                      positions={pathCoordinates}
                      color="#2563eb"
                      weight={4}
                      opacity={0.8}
                    />
                  )}

                  {navTarget && routeCoords.length > 1 && (
                    <Polyline
                      positions={routeCoords}
                      color="#f97316"
                      weight={5}
                      opacity={0.85}
                    />
                  )}
                </MapContainer>
              </div>
            )}

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl shadow-lg p-4 border border-slate-100">
                <div className="flex items-center gap-2 mb-1">
                  <WalletIcon className="w-4 h-4 text-green-600" />
                  <p className="text-sm text-slate-500">Today's Earnings</p>
                </div>
                <p className="text-2xl font-bold text-slate-800">
                  ₹
                  {earnings?.reduce(
                    (sum, ride) => sum + Math.round(ride.fare?.totalFare || 0),
                    0,
                  ) || 0}
                </p>
              </div>
              <div className="bg-white rounded-2xl shadow-lg p-4 border border-slate-100">
                <div className="flex items-center gap-2 mb-1">
                  <HistoryIcon className="w-4 h-4 text-blue-600" />
                  <p className="text-sm text-slate-500">Total Rides</p>
                </div>
                <p className="text-2xl font-bold text-slate-800">
                  {rideHistory?.length || 0}
                </p>
              </div>
            </div>

            {/* Path Statistics */}
            {ridePath.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-4 border border-slate-100 animate-in slide-in-from-bottom-4 duration-300">
                <div className="flex items-center gap-2 mb-2">
                  <MapPinIcon className="w-4 h-4 text-blue-600" />
                  <p className="text-sm font-medium text-slate-700">
                    Trip Statistics
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div>
                    <p className="text-xs text-slate-500">Distance</p>
                    <p className="font-bold text-slate-800">
                      {formatDistance(distanceTraveled)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Duration</p>
                    <p className="font-bold text-slate-800">
                      {formatDuration(duration)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Avg Speed</p>
                    <p className="font-bold text-slate-800">
                      {duration > 0
                        ? `${((distanceTraveled / duration) * 3600).toFixed(1)}km/h`
                        : "0km/h"}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Rating Modal */}
      {showRatingModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6">
            <div className="text-center mb-6">
              <h3 className="text-xl font-bold text-gray-800">
                Rate Your Driver
              </h3>
              <p className="text-gray-500 text-sm">How was your ride?</p>
            </div>

            <div className="flex justify-center gap-2 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRatingData({ ...ratingData, rating: star })}
                  disabled={ratingSubmitted}
                  className={`w-12 h-12 rounded-full text-2xl transition-all duration-200 ${
                    ratingData.rating >= star
                      ? "bg-yellow-400 text-white scale-110"
                      : "bg-gray-100 text-gray-300 hover:bg-gray-200"
                  }`}
                >
                  ★
                </button>
              ))}
            </div>

            <textarea
              value={ratingData.feedback}
              onChange={(e) =>
                setRatingData({ ...ratingData, feedback: e.target.value })
              }
              placeholder="Share your feedback (optional)"
              disabled={ratingSubmitted}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl resize-none h-24"
            />

            <div className="flex gap-3 mt-4">
              <button
                onClick={() => {
                  setShowRatingModal(false);
                  setCurrentRide(null);
                  setRideStatus("idle");
                  clearRideSession();
                }}
                className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-semibold"
              >
                {ratingSubmitted ? "Close" : "Skip"}
              </button>
              {!ratingSubmitted && (
                <button
                  onClick={submitRating}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-semibold"
                >
                  Submit
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {showOtpModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6">
            <h3 className="text-xl font-bold text-slate-800 mb-2">
              Enter Ride OTP
            </h3>
            <p className="text-slate-500 text-sm mb-4">
              Ask the rider for their OTP to start the trip
            </p>
            <input
              type="text"
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value)}
              placeholder="Enter OTP"
              maxLength={6}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-center text-2xl tracking-widest font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
            {otpError && (
              <p className="text-red-500 text-sm mt-2">{otpError}</p>
            )}
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => setShowOtpModal(false)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl font-medium"
              >
                Cancel
              </button>
              <button
                onClick={verifyOtpAndStart}
                disabled={loading}
                className="flex-1 bg-gradient-to-br from-green-500 to-emerald-600 text-white py-3 rounded-xl font-medium disabled:opacity-50"
              >
                {loading ? "Verifying..." : "Start Ride"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DriverHome;

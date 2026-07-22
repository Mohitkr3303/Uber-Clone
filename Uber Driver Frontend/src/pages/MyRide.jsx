import { useEffect, useState, useRef } from "react";
import { socket } from "../socket/socket";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import {
  MapPinIcon,
  CarIcon,
  ClockIcon,
  StarIcon,
  WalletIcon,
  HistoryIcon,
  NavigationIcon,
  UsersIcon,
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PlayIcon,
  StopCircleIcon,
  XIcon,
  AlertCircleIcon,
  CheckCircleIcon,
  ActivityIcon,
  Loader2,
  RefreshCwIcon,
  ArrowLeftIcon,
  HomeIcon,
  UserIcon,
  PhoneIcon,
  MailIcon,
  DollarSignIcon,
  TrendingUpIcon,
  AwardIcon,
} from "lucide-react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function MyRide() {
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

  const navigate = useNavigate();
  const DriverID = JSON.parse(sessionStorage.getItem("driver"))?._id;

  // DriverHome persists the in-progress ride to sessionStorage under this
  // same key so a refresh doesn't lose it. This page used to only ever
  // learn about an active ride from a live socket event fired while it was
  // mounted, so navigating here (or reloading) mid-ride showed nothing.
  // Read that same session on mount so this page starts in sync.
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

  // State variables
  const [loading, setLoading] = useState(true);
  const [currentRide, setCurrentRide] = useState(
    () => loadRideSession()?.currentRide || null,
  );
  const [rideHistory, setRideHistory] = useState([]);
  const [rideStatus, setRideStatus] = useState(
    () => loadRideSession()?.rideStatus || "idle",
  );
  const [liveLocation, setLiveLocation] = useState(null);
  const [ridePath, setRidePath] = useState(
    () => loadRideSession()?.ridePath || [],
  );
  const [distanceTraveled, setDistanceTraveled] = useState(
    () => loadRideSession()?.distanceTraveled || 0,
  );
  const [duration, setDuration] = useState(() => {
    const s = loadRideSession();
    if (s?.startTime && s?.rideStatus === "onRide") {
      return Math.floor((Date.now() - s.startTime) / 1000);
    }
    return 0;
  });
  const [speed, setSpeed] = useState(0);
  const [accuracy, setAccuracy] = useState(null);
  const [trackingActive, setTrackingActive] = useState(
    () => loadRideSession()?.trackingActive || false,
  );
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [ratingData, setRatingData] = useState({ rating: 0, feedback: "" });
  const [ratingSubmitted, setRatingSubmitted] = useState(false);
  const [selectedRide, setSelectedRide] = useState(null);
  const [showRideDetails, setShowRideDetails] = useState(false);
  const [loadingAction, setLoadingAction] = useState(false);
  const [earningsSummary, setEarningsSummary] = useState({
    total: 0,
    today: 0,
    week: 0,
    month: 0,
    rides: 0,
    avgRating: 0,
  });

  const trackingIntervalRef = useRef(null);
  const locationWatchRef = useRef(null);
  const startTimeRef = useRef(null);
  const previousLocationRef = useRef(null);

  useEffect(() => {
    const s = loadRideSession();
    if (s?.startTime) startTimeRef.current = s.startTime;
  }, []);

  // Keep the shared session file up to date so DriverHome (or a refresh)
  // stays in sync with any ride actions taken from this page.
  useEffect(() => {
    if (currentRide) {
      saveRideSession({
        ...loadRideSession(),
        currentRide,
        rideStatus,
        trackingActive,
        ridePath,
        distanceTraveled,
        startTime: startTimeRef.current,
      });
    } else {
      clearRideSession();
    }
  }, [currentRide, rideStatus, trackingActive, ridePath, distanceTraveled]);

  // Calculate distance between two coordinates
  function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  // Fetch ride history
  const fetchRideHistory = async () => {
    try {
      const response = await axios.post(
        "https://ride-app-backend-uydz.onrender.com/api/v1/driver/ride-history",
        { driverId: DriverID },
        { withCredentials: true }
      );
      if (response.data.statusCode === 200) {
        const history = response.data.data;
        setRideHistory(history);
        calculateEarnings(history);
      }
    } catch (error) {
      console.error("Error fetching ride history:", error);
    }
  };

  // Calculate earnings summary
  const calculateEarnings = (history) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const weekStart = new Date(today);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    let total = 0, todayEarnings = 0, weekEarnings = 0, monthEarnings = 0;
    let rideCount = 0;
    let ratingSum = 0;
    let ratingCount = 0;

    history.forEach(ride => {
      const fare = ride.fare?.totalFare || ride.fare || 0;
      total += fare;
      rideCount++;

      const rideDate = new Date(ride.createdAt);
      if (rideDate >= today) todayEarnings += fare;
      if (rideDate >= weekStart) weekEarnings += fare;
      if (rideDate >= monthStart) monthEarnings += fare;

      if (ride.rating) {
        ratingSum += ride.rating;
        ratingCount++;
      }
    });

    setEarningsSummary({
      total,
      today: todayEarnings,
      week: weekEarnings,
      month: monthEarnings,
      rides: rideCount,
      avgRating: ratingCount > 0 ? Math.round((ratingSum / ratingCount) * 10) / 10 : 0,
    });
  };

  // Cancel ride by driver
  const cancelRide = async (rideId) => {
    if (!window.confirm("Are you sure you want to cancel this ride?")) return;
    
    setLoadingAction(true);
    try {
      const response = await axios.post(
        "https://ride-app-backend-uydz.onrender.com/api/v1/driver/cancel-ride",
        { rideId, driverId: DriverID },
        { withCredentials: true }
      );
      
      if (response.data.statusCode === 200) {
        showToast("success", "Ride cancelled successfully");
        setCurrentRide(null);
        setRideStatus("idle");
        setTrackingActive(false);
        setRidePath([]);
        setDistanceTraveled(0);
        setDuration(0);
        fetchRideHistory();
      }
    } catch (error) {
      console.error("Error cancelling ride:", error);
      showToast("error", error?.response?.data?.message || "Failed to cancel ride");
    } finally {
      setLoadingAction(false);
    }
  };

  // Start ride
  const startRide = async () => {
    if (!currentRide) return;
    setLoadingAction(true);
    try {
      socket.emit("driver:startRide", {
        rideId: currentRide._id,
      });
      setRideStatus("onRide");
      startTimeRef.current = Date.now();
      showToast("success", "Ride started! Please proceed to destination.");
    } catch (error) {
      console.error("Error starting ride:", error);
      showToast("error", "Failed to start ride");
    } finally {
      setLoadingAction(false);
    }
  };

  // End ride
  const endRide = async () => {
    if (!currentRide) return;
    setLoadingAction(true);
    try {
      socket.emit("driver:endRide", {
        rideId: currentRide._id,
      });
      setTrackingActive(false);
      setShowRatingModal(true);
      setRatingSubmitted(false);
      if (trackingIntervalRef.current) {
        clearInterval(trackingIntervalRef.current);
      }
      showToast("success", "Ride completed successfully! Please rate your rider.");
    } catch (error) {
      console.error("Error ending ride:", error);
      showToast("error", "Failed to end ride");
    } finally {
      setLoadingAction(false);
    }
  };

  // Submit rating
  const submitRating = async () => {
    if (ratingData.rating === 0) {
      showToast("warning", "Please select a rating");
      return;
    }

    try {
      const response = await axios.patch(
        `https://ride-app-backend-uydz.onrender.com/api/v1/driver/rate-user/${currentRide?._id}`,
        { 
          rating: ratingData.rating, 
          feedback: ratingData.feedback 
        },
        { withCredentials: true }
      );
      
      if (response.data.statusCode === 200) {
        setRatingSubmitted(true);
        showToast("success", "Rating submitted successfully!");
        setTimeout(() => {
          setShowRatingModal(false);
          setRatingData({ rating: 0, feedback: "" });
          setRideStatus("idle");
          setCurrentRide(null);
          setRidePath([]);
          setDistanceTraveled(0);
          setDuration(0);
          fetchRideHistory();
        }, 1500);
      }
    } catch (error) {
      console.error("Error submitting rating:", error);
      showToast("error", error?.response?.data?.message || "Failed to submit rating");
    }
  };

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

  // Format date
  function formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  // Get status badge
  const getStatusBadge = (status) => {
    const statusMap = {
      'pending': { label: 'Pending', color: 'bg-yellow-500' },
      'accepted': { label: 'Accepted', color: 'bg-blue-500' },
      'onRide': { label: 'On Ride', color: 'bg-green-500' },
      'completed': { label: 'Completed', color: 'bg-purple-500' },
      'cancelled': { label: 'Cancelled', color: 'bg-red-500' },
      'searching': { label: 'Searching', color: 'bg-orange-500' },
    };
    return statusMap[status] || { label: status, color: 'bg-gray-500' };
  };

  // Get status icon
  const getStatusIcon = (status) => {
    switch(status) {
      case 'pending': return <ClockIcon className="w-4 h-4" />;
      case 'accepted': return <CheckCircleIcon className="w-4 h-4" />;
      case 'onRide': return <CarIcon className="w-4 h-4" />;
      case 'completed': return <StarIcon className="w-4 h-4" />;
      case 'cancelled': return <XIcon className="w-4 h-4" />;
      default: return <AlertCircleIcon className="w-4 h-4" />;
    }
  };

  // Initialize
  useEffect(() => {
    if (!DriverID) {
      navigate('/login');
      return;
    }

    const init = async () => {
      setLoading(true);
      await fetchRideHistory();
      setLoading(false);
    };

    init();

    // Location tracking
    if (navigator.geolocation) {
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

          if (previousLocationRef.current && trackingActive) {
            const dist = calculateDistance(
              previousLocationRef.current.lat,
              previousLocationRef.current.lng,
              coords.lat,
              coords.lng
            );
            if (dist > 0.001) {
              setDistanceTraveled(prev => prev + dist);
              setRidePath(prev => [...prev, coords]);
            }
          }
          previousLocationRef.current = coords;
        },
        (error) => console.error("Location error:", error),
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    }

    // Socket listeners
    socket.on("ride:started", (data) => {
      console.log("Ride started:", data);
      setRideStatus("onRide");
      setCurrentRide(data);
      startTimeRef.current = Date.now();
      fetchRideHistory();
    });

    socket.on("ride:completed", (data) => {
      console.log("Ride completed:", data);
      setRideStatus("completed");
      setCurrentRide(data);
      setTrackingActive(false);
      setShowRatingModal(true);
      setRatingSubmitted(false);
      fetchRideHistory();
      if (trackingIntervalRef.current) {
        clearInterval(trackingIntervalRef.current);
      }
    });

    socket.on("ride:cancelled", (data) => {
      console.log("Ride cancelled:", data);
      setRideStatus("idle");
      setCurrentRide(null);
      setTrackingActive(false);
      setRidePath([]);
      setDistanceTraveled(0);
      setDuration(0);
      fetchRideHistory();
      if (trackingIntervalRef.current) {
        clearInterval(trackingIntervalRef.current);
      }
    });

    return () => {
      if (locationWatchRef.current) {
        navigator.geolocation.clearWatch(locationWatchRef.current);
      }
      if (trackingIntervalRef.current) {
        clearInterval(trackingIntervalRef.current);
      }
      socket.off("ride:started");
      socket.off("ride:completed");
      socket.off("ride:cancelled");
    };
  }, [DriverID]);

  // Duration timer
  useEffect(() => {
    if (rideStatus === "onRide" && startTimeRef.current) {
      const timer = setInterval(() => {
        setDuration(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [rideStatus]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
          <p className="text-gray-600 font-medium">Loading your rides...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40 p-4 md:p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-xl shadow-blue-100/50 p-6 border border-white/50">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/')}
                className="p-2 hover:bg-slate-100 rounded-xl transition-colors duration-200"
              >
                <ArrowLeftIcon className="w-6 h-6 text-slate-600" />
              </button>
              <div className="bg-gradient-to-br from-purple-600 to-indigo-600 p-3 rounded-2xl shadow-lg shadow-purple-500/30">
                <HistoryIcon className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                  My Rides
                </h1>
                <p className="text-slate-500 text-sm">Manage and track your ride history</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={fetchRideHistory}
                className="bg-blue-100 hover:bg-blue-200 text-blue-700 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 flex items-center gap-2"
              >
                <RefreshCwIcon className="w-4 h-4" />
                Refresh
              </button>
              <div className="bg-slate-100 px-4 py-2 rounded-full text-slate-600 text-sm font-medium flex items-center gap-2">
                <UsersIcon className="w-4 h-4" />
                ID: {DriverID?.slice(-6)}
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl shadow-lg p-4 border border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 font-medium">Total Earnings</p>
                <p className="text-xl font-bold text-green-600">₹{earningsSummary.total}</p>
              </div>
              <div className="bg-green-100 p-2 rounded-xl">
                <DollarSignIcon className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-4 border border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 font-medium">Total Rides</p>
                <p className="text-xl font-bold text-blue-600">{earningsSummary.rides}</p>
              </div>
              <div className="bg-blue-100 p-2 rounded-xl">
                <CarIcon className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-4 border border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 font-medium">Today's Earnings</p>
                <p className="text-xl font-bold text-purple-600">₹{earningsSummary.today}</p>
              </div>
              <div className="bg-purple-100 p-2 rounded-xl">
                <TrendingUpIcon className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Current Active Ride */}
        {currentRide && rideStatus !== 'completed' && (
          <div className="bg-white rounded-3xl shadow-xl shadow-blue-100/50 p-6 border border-white/50">
            <div className="flex items-center gap-3 mb-4">
              <div className={`p-2 rounded-xl ${rideStatus === 'onRide' ? 'bg-green-500' : 'bg-blue-500'}`}>
                <CarIcon className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-bold text-slate-800">Current Ride</h2>
              <span className={`ml-auto px-3 py-1 rounded-full text-xs font-medium text-white ${getStatusBadge(rideStatus).color}`}>
                {getStatusBadge(rideStatus).label}
              </span>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 mb-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-slate-500">Ride ID</p>
                  <p className="font-medium text-slate-800">{currentRide._id?.slice(-8)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Fare</p>
                  <p className="font-medium text-slate-800">₹{currentRide.fare?.totalFare || currentRide.fare || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Pickup</p>
                  <p className="font-medium text-slate-800 text-sm truncate">{currentRide.pickup?.address || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Dropoff</p>
                  <p className="font-medium text-slate-800 text-sm truncate">{currentRide.dropoff?.address || 'N/A'}</p>
                </div>
              </div>
            </div>

            {trackingActive && (
              <div className="bg-blue-50 rounded-xl p-3 mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ActivityIcon className="w-4 h-4 text-blue-600 animate-pulse" />
                  <span className="text-sm text-blue-700 font-medium">Live Tracking</span>
                </div>
                <div className="flex gap-4 text-sm">
                  <div>
                    <span className="text-blue-700">Distance:</span>
                    <span className="font-bold text-blue-900 ml-1">{formatDistance(distanceTraveled)}</span>
                  </div>
                  <div>
                    <span className="text-blue-700">Duration:</span>
                    <span className="font-bold text-blue-900 ml-1">{formatDuration(duration)}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-3 flex-wrap">
              {rideStatus === 'accepted' && (
                <>
                  <button
                    onClick={startRide}
                    disabled={loadingAction}
                    className="flex-1 bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white py-3 rounded-xl font-medium shadow-lg shadow-green-500/30 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <PlayIcon className="w-5 h-5" />
                    Start Ride
                  </button>
                  <button
                    onClick={() => cancelRide(currentRide._id)}
                    disabled={loadingAction}
                    className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 py-3 rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <XIcon className="w-5 h-5" />
                    Cancel Ride
                  </button>
                </>
              )}
              {rideStatus === 'onRide' && (
                <button
                  onClick={endRide}
                  disabled={loadingAction}
                  className="w-full bg-gradient-to-br from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white py-3 rounded-xl font-medium shadow-lg shadow-purple-500/30 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <StopCircleIcon className="w-5 h-5" />
                  End Ride
                </button>
              )}
            </div>
          </div>
        )}

        {/* Ride History */}
        <div className="bg-white rounded-3xl shadow-xl shadow-blue-100/50 p-6 border border-white/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-gradient-to-br from-indigo-500 to-purple-500 p-2 rounded-xl">
              <HistoryIcon className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">Ride History</h2>
            <span className="ml-auto text-sm text-slate-500">{rideHistory.length} rides</span>
          </div>

          {rideHistory.length === 0 ? (
            <div className="text-center py-12">
              <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CarIcon className="w-10 h-10 text-slate-300" />
              </div>
              <p className="text-slate-500 text-lg font-medium">No ride history</p>
              <p className="text-slate-400 text-sm">Your completed rides will appear here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {rideHistory.map((ride) => {
                const status = getStatusBadge(ride.status);
                return (
                  <div
                    key={ride._id}
                    className="bg-slate-50 hover:bg-white rounded-2xl p-4 border border-slate-100 hover:border-slate-200 transition-all duration-200 cursor-pointer"
                    onClick={() => {
                      setSelectedRide(ride);
                      setShowRideDetails(true);
                    }}
                  >
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className={`${status.color} p-2 rounded-xl text-white`}>
                          {getStatusIcon(ride.status)}
                        </div>
                        <div>
                          <p className="font-medium text-slate-800">
                            Ride #{ride._id?.slice(-8)}
                          </p>
                          <div className="flex items-center gap-3 text-xs text-slate-500">
                            <span>{formatDate(ride.createdAt)}</span>
                            <span>•</span>
                            <span>₹{ride.fare?.totalFare || ride.fare || 0}</span>
                            <span>•</span>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${status.color} text-white`}>
                              {status.label}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {ride.rating && (
                          <div className="flex items-center gap-1 bg-yellow-50 px-3 py-1 rounded-full">
                            <StarIcon className="w-4 h-4 text-yellow-500" />
                            <span className="text-sm font-medium text-yellow-700">{ride.rating}</span>
                          </div>
                        )}
                        <ChevronRightIcon className="w-4 h-4 text-slate-400" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Ride Details Modal */}
        {showRideDetails && selectedRide && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 animate-in zoom-in-90 duration-300">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="bg-gradient-to-br from-blue-500 to-indigo-500 p-2 rounded-xl">
                    <CarIcon className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800">Ride Details</h3>
                </div>
                <button
                  onClick={() => setShowRideDetails(false)}
                  className="p-2 hover:bg-slate-100 rounded-xl transition-colors duration-200"
                >
                  <XIcon className="w-5 h-5 text-slate-600" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-500">Ride ID</p>
                    <p className="font-medium text-slate-800">{selectedRide._id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Status</p>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium text-white ${getStatusBadge(selectedRide.status).color}`}>
                      {getStatusBadge(selectedRide.status).label}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Date & Time</p>
                    <p className="font-medium text-slate-800">{formatDate(selectedRide.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Fare</p>
                    <p className="font-medium text-slate-800">₹{selectedRide.fare?.totalFare || selectedRide.fare || 0}</p>
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-4">
                  <p className="text-sm font-medium text-slate-700 mb-2">Route Information</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-start gap-2">
                      <MapPinIcon className="w-4 h-4 text-green-500 mt-0.5" />
                      <div>
                        <p className="text-xs text-slate-500">Pickup</p>
                        <p className="text-slate-800">{selectedRide.pickup || 'N/A'}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPinIcon className="w-4 h-4 text-red-500 mt-0.5" />
                      <div>
                        <p className="text-xs text-slate-500">Dropoff</p>
                        <p className="text-slate-800">{selectedRide.destination || 'N/A'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {selectedRide.rating && (
                  <div className="border-t border-slate-200 pt-4">
                    <p className="text-sm font-medium text-slate-700 mb-2">Rating & Feedback</p>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <StarIcon
                            key={star}
                            className={`w-5 h-5 ${star <= selectedRide.rating ? 'text-yellow-400 fill-yellow-400' : 'text-slate-300'}`}
                          />
                        ))}
                      </div>
                      <span className="text-sm font-medium text-slate-700">{selectedRide.rating}/5</span>
                    </div>
                    {selectedRide.feedback && (
                      <p className="mt-2 text-sm text-slate-600 bg-slate-50 p-3 rounded-xl">
                        "{selectedRide.feedback}"
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setShowRideDetails(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-2.5 rounded-xl font-medium transition-all duration-200"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Rating Modal */}
        {showRatingModal && currentRide && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 animate-in zoom-in-90 duration-300">
              <div className="text-center mb-6">
                <div className="bg-gradient-to-br from-yellow-400 to-orange-400 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                  <StarIcon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-slate-800">Rate Your Rider</h3>
                <p className="text-slate-500 text-sm">How was your experience?</p>
                {ratingSubmitted && (
                  <p className="text-green-600 text-sm mt-2">Rating submitted successfully!</p>
                )}
              </div>

              <div className="flex justify-center gap-2 mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRatingData({ ...ratingData, rating: star })}
                    disabled={ratingSubmitted}
                    className={`w-12 h-12 rounded-full text-2xl transition-all duration-200 ${
                      ratingData.rating >= star
                        ? "bg-yellow-400 text-white shadow-lg shadow-yellow-400/30 scale-110"
                        : "bg-slate-100 text-slate-300 hover:bg-slate-200"
                    } ${ratingSubmitted ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    ★
                  </button>
                ))}
              </div>

              <textarea
                value={ratingData.feedback}
                onChange={(e) => setRatingData({ ...ratingData, feedback: e.target.value })}
                placeholder="Share your feedback (optional)"
                disabled={ratingSubmitted}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none h-24 disabled:opacity-50"
              />

              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => {
                    setShowRatingModal(false);
                    setRideStatus("idle");
                    setCurrentRide(null);
                    fetchRideHistory();
                  }}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl font-medium transition-all duration-200"
                >
                  {ratingSubmitted ? "Close" : "Skip"}
                </button>
                {!ratingSubmitted && (
                  <button
                    onClick={submitRating}
                    className="flex-1 bg-gradient-to-br from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-3 rounded-xl font-medium shadow-lg shadow-blue-500/30 transition-all duration-200"
                  >
                    Submit
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default MyRide;
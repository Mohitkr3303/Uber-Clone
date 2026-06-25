import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import {
  getActiveRideAPI,
  getRideHistoryAPI,
  getRideDetailsAPI,
  rateFeedbackDriverAPI,
} from "../service/rideApi.js";
import {
  MdDirectionsCar,
  MdHistory,
  MdStar,
  MdStarBorder,
  MdLocationOn,
  MdAccessTime,
  MdMoney,
  MdClose,
  MdPerson,
  MdCalendarToday,
  MdSearch,
} from "react-icons/md";
import {
  FaRupeeSign,
  FaMapMarkerAlt,
  FaUser,
  FaPhone,
  FaCar,
} from "react-icons/fa";
import { GiSteeringWheel } from "react-icons/gi";
import { format } from "date-fns";

import "sweetalert2/dist/sweetalert2.min.css";

const RideManagement = () => {
  const [activeRide, setActiveRide] = useState(null);
  const [rideHistory, setRideHistory] = useState([]);
  const [selectedRideDetails, setSelectedRideDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("active");
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedRideForRating, setSelectedRideForRating] = useState(null);
  const [ratingData, setRatingData] = useState({
    rating: 0,
    feedback: "",
  });
  const [hoverRating, setHoverRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  // Fetch active ride
  const fetchActiveRide = async () => {
    try {
      const response = await getActiveRideAPI();
      if (response?.data?.data && Object.keys(response.data.data).length > 0) {
        setActiveRide(response.data.data);
      } else {
        setActiveRide(null);
      }
    } catch (error) {
      console.error("Error fetching active ride:", error);
      setActiveRide(null);
    }
  };

  // Fetch ride history
  const fetchRideHistory = async () => {
    try {
      const response = await getRideHistoryAPI();
      let historyData = [];
      if (response?.data?.data) {
        historyData = response.data.data;
      } else if (response?.data) {
        historyData = response.data;
      } else if (Array.isArray(response)) {
        historyData = response;
      }
      setRideHistory(Array.isArray(historyData) ? historyData : []);
    } catch (error) {
      console.error("Error fetching ride history:", error);
      setRideHistory([]);
      showToast("error", "Failed to load ride history", 3000);
    }
  };

  // Fetch ride details
  const fetchRideDetails = async (locationId) => {
    try {
      const response = await getRideDetailsAPI(locationId);
      let detailsData = [];

      // Handle the response structure
      if (response?.data?.data) {
        detailsData = response.data.data;
      } else if (response?.data) {
        detailsData = response.data;
      }

      console.log("Ride Details Response:", detailsData); // Debug log

      if (Array.isArray(detailsData) && detailsData.length > 0) {
        // The first item in the array contains the ride details
        const rideDetail = detailsData[0];

        // Safely extract fare amount
        let fareAmount = 0;
        if (rideDetail.fare) {
          if (typeof rideDetail.fare === "object") {
            fareAmount =
              rideDetail.fare.totalFare || rideDetail.fare.baseFare || 0;
          } else {
            fareAmount = rideDetail.fare;
          }
        }

        // Format the ride details for display
        const formattedDetails = {
          ...rideDetail,
          displayFare: fareAmount,
          fareBreakdown: rideDetail.fare,
          status: rideDetail.status || "pending",
          rideId: rideDetail._id,
          routeId: rideDetail.route,
          createdAt: rideDetail.createdAt,
          updatedAt: rideDetail.updatedAt,
        };

        setSelectedRideDetails(formattedDetails);
        setShowDetailsModal(true);
      } else {
        showToast("info", "No details found for this ride", 2000);
      }
    } catch (error) {
      console.error("Error fetching ride details:", error);
      Swal.fire({
        icon: "error",
        title: "Failed to Load",
        text: error.response?.data?.message || "Could not load ride details",
        confirmButtonColor: "#3b82f6",
      });
    }
  };

  // Rate driver
  const handleRateDriver = async () => {
    if (ratingData.rating === 0) {
      Swal.fire({
        icon: "warning",
        title: "Rating Required",
        text: "Please select a rating before submitting",
        confirmButtonColor: "#3b82f6",
      });
      return;
    }

    setIsSubmitting(true);
    Swal.fire({
      title: "Submitting Rating...",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    try {
      await rateFeedbackDriverAPI(selectedRideForRating._id, {
        rating: ratingData.rating,
        feedback: ratingData.feedback,
      });
      Swal.close();
      showToast("success", "Thank you for your feedback!", 2000);
      setShowRatingModal(false);
      setRatingData({ rating: 0, feedback: "" });
      setSelectedRideForRating(null);
      await fetchRideHistory();
    } catch (error) {
      Swal.close();
      console.error("Error submitting rating:", error);
      Swal.fire({
        icon: "error",
        title: "Failed to Submit",
        text: error.response?.data?.message || "Could not submit rating",
        confirmButtonColor: "#3b82f6",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchActiveRide(), fetchRideHistory()]);
      setLoading(false);
    };
    loadData();
  }, []);

  // Get status badge color
  const getStatusBadge = (status) => {
    const statusColors = {
      pending: "bg-yellow-100 text-yellow-800",
      searching: "bg-blue-100 text-blue-800",
      accepted: "bg-green-100 text-green-800",
      arriving: "bg-purple-100 text-purple-800",
      onRide: "bg-indigo-100 text-indigo-800",
      onride: "bg-indigo-100 text-indigo-800",
      completed: "bg-gray-100 text-gray-800",
      cancelled: "bg-red-100 text-red-800",
      rejected: "bg-orange-100 text-orange-800",
    };
    return statusColors[status?.toLowerCase()] || "bg-gray-100 text-gray-800";
  };

  // Get status icon
  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "searching":
        return <MdSearch className="text-blue-600" />;
      case "accepted":
        return <FaUser className="text-green-600" />;
      case "arriving":
        return <FaCar className="text-purple-600" />;
      case "onride":
      case "onRide":
        return <GiSteeringWheel className="text-indigo-600" />;
      case "completed":
        return <MdHistory className="text-gray-600" />;
      case "cancelled":
        return <MdClose className="text-red-600" />;
      default:
        return <MdDirectionsCar className="text-gray-600" />;
    }
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";
    try {
      return format(new Date(date), "MMM dd, yyyy • hh:mm a");
    } catch (error) {
      return "Invalid Date";
    }
  };

  // Render stars for rating
  const renderStars = (
    rating,
    interactive = false,
    onRatingClick,
    onRatingHover,
  ) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <button
          key={i}
          type="button"
          onClick={() => interactive && onRatingClick(i)}
          onMouseEnter={() => interactive && onRatingHover(i)}
          onMouseLeave={() => interactive && onRatingHover(0)}
          className={
            interactive
              ? "cursor-pointer transition-transform hover:scale-110"
              : "cursor-default"
          }
        >
          {i <= (interactive ? hoverRating || ratingData.rating : rating) ? (
            <MdStar className="text-yellow-400 text-3xl" />
          ) : (
            <MdStarBorder className="text-gray-300 text-3xl" />
          )}
        </button>,
      );
    }
    return stars;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex justify-center items-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading ride information...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
            My Rides
          </h1>
          <p className="text-gray-500 mt-2">
            Track your active rides and view history
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-gray-200">
          <button
            onClick={() => setActiveTab("active")}
            className={`px-6 py-3 font-semibold transition-all duration-200 flex items-center gap-2 ${
              activeTab === "active"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <MdDirectionsCar size={20} />
            Active Ride
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`px-6 py-3 font-semibold transition-all duration-200 flex items-center gap-2 ${
              activeTab === "history"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <MdHistory size={20} />
            Ride History
          </button>
        </div>

        {/* Active Ride Section */}
        {activeTab === "active" && (
          <div>
            {activeRide ? (
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                {/* Ride Status Header */}
                <div className={`${getStatusBadge(activeRide.status)} p-5`}>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(activeRide.status)}
                      <div>
                        <span className="font-bold text-lg capitalize">
                          {activeRide.status}
                        </span>
                        <p className="text-sm opacity-75">Ride Status</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm opacity-75">Ride ID</p>
                      <p className="font-mono text-sm">
                        #{activeRide._id?.slice(-8)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Ride Details */}
                <div className="p-6 space-y-5">
                  {/* Pickup Location */}
                  {activeRide.pickup && (
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                          <MdLocationOn className="text-green-600 text-xl" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-500 font-medium">
                          PICKUP LOCATION
                        </p>
                        <p className="font-semibold text-gray-800 mt-1">
                          {activeRide.pickup?.address ||
                            "Location selected on map"}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Destination */}
                  {activeRide.destination && (
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                          <FaMapMarkerAlt className="text-red-600 text-xl" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-500 font-medium">
                          DESTINATION
                        </p>
                        <p className="font-semibold text-gray-800 mt-1">
                          {activeRide.destination?.address ||
                            "Location selected on map"}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Driver Info (if assigned) */}
                  {activeRide.driver && (
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4">
                      <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                        <FaUser className="text-blue-600" />
                        Driver Information
                      </h3>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-xs text-gray-500">Driver Name</p>
                          <p className="font-medium text-gray-800">
                            {activeRide.driver.name || "N/A"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Vehicle</p>
                          <p className="font-medium text-gray-800">
                            {activeRide.driver.vehicle || "N/A"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Plate Number</p>
                          <p className="font-medium text-gray-800">
                            {activeRide.driver.plateNumber || "N/A"}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Fare */}
                  <div className="flex items-start gap-4 pt-2">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                        <MdMoney className="text-yellow-600 text-xl" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-500 font-medium">FARE</p>
                      <p className="text-2xl font-bold text-green-600 flex items-center gap-1">
                        <FaRupeeSign size={18} />
                        {typeof activeRide.fare === "object"
                          ? activeRide.fare.totalFare?.toFixed(2) ||
                            activeRide.fare.baseFare ||
                            0
                          : activeRide.fare || "Calculating..."}
                      </p>
                    </div>
                  </div>

                  {/* View Details Button */}
                  {activeRide.route && (
                    <button
                      onClick={() => fetchRideDetails(activeRide.route)}
                      className="w-full bg-blue-600 text-white px-4 py-3 rounded-xl hover:bg-blue-700 transition-all duration-200 flex items-center justify-center gap-2 font-semibold mt-2"
                    >
                      <MdHistory size={18} />
                      View Full Details
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                <div className="text-gray-400 mb-4">
                  <MdDirectionsCar size={80} className="mx-auto" />
                </div>
                <h3 className="text-2xl font-semibold text-gray-600 mb-2">
                  No Active Rides
                </h3>
                <p className="text-gray-500">
                  You don't have any active rides at the moment
                </p>
              </div>
            )}
          </div>
        )}

        {/* Ride History Section */}
        {activeTab === "history" && (
          <div>
            {rideHistory.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                <div className="text-gray-400 mb-4">
                  <MdHistory size={80} className="mx-auto" />
                </div>
                <h3 className="text-2xl font-semibold text-gray-600 mb-2">
                  No Ride History
                </h3>
                <p className="text-gray-500">
                  Your past rides will appear here
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {rideHistory.map((ride) => (
                  <div
                    key={ride._id}
                    className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300"
                  >
                    <div className="p-5">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(ride.status)}`}
                          >
                            {ride.status?.toUpperCase()}
                          </span>
                          <p className="text-xs text-gray-400 font-mono">
                            #{ride._id?.slice(-8)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-bold text-green-600 flex items-center gap-1">
                            <FaRupeeSign size={16} />
                            {typeof ride.fare === "object"
                              ? ride.fare.totalFare?.toFixed(2) ||
                                ride.fare.baseFare ||
                                0
                              : ride.fare || "N/A"}
                          </p>
                        </div>
                      </div>

                      {/* Ride Info */}
                      <div className="space-y-2 mb-4">
                        {ride.pickup?.address && (
                          <div className="flex items-start gap-2">
                            <div className="w-2 h-2 bg-green-600 rounded-full mt-2"></div>
                            <div className="flex-1">
                              <p className="text-xs text-gray-500">FROM</p>
                              <p className="text-sm text-gray-700">
                                {ride.pickup.address}
                              </p>
                            </div>
                          </div>
                        )}
                        {ride.destination?.address && (
                          <div className="flex items-start gap-2">
                            <div className="w-2 h-2 bg-red-600 rounded-full mt-2"></div>
                            <div className="flex-1">
                              <p className="text-xs text-gray-500">TO</p>
                              <p className="text-sm text-gray-700">
                                {ride.destination.address}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Date and Time */}
                      <div className="flex items-center gap-4 mb-4 pt-2 border-t border-gray-100">
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <MdCalendarToday size={12} />
                          {formatDate(ride.createdAt)}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <MdAccessTime size={12} />
                          Status: {ride.status}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-3">
                        <button
                          onClick={() => fetchRideDetails(ride._id)}
                          className="flex-1 bg-blue-50 text-blue-600 px-3 py-2 rounded-lg hover:bg-blue-100 transition-all duration-200 flex items-center justify-center gap-2 text-sm font-medium"
                        >
                          <MdHistory size={16} />
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Ride Details Modal */}
      {showDetailsModal && selectedRideDetails && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          style={{ backdropFilter: "blur(4px)" }}
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <MdHistory size={24} />
                Ride Details
              </h2>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <MdClose size={24} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5">
              {/* Ride Status */}
              <div
                className={`${getStatusBadge(selectedRideDetails.status)} p-4 rounded-xl`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(selectedRideDetails.status)}
                    <span className="font-semibold capitalize text-lg">
                      {selectedRideDetails.status}
                    </span>
                  </div>
                  <p className="text-sm font-mono">
                    ID: #{selectedRideDetails._id?.slice(-8)}
                  </p>
                </div>
              </div>

              {/* Route Information */}
              {selectedRideDetails.pickup && (
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <MdLocationOn className="text-green-600 text-xl" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-500 font-medium">
                      PICKUP LOCATION
                    </p>
                    <p className="text-gray-800 font-medium mt-1">
                      {selectedRideDetails.pickup?.address || "N/A"}
                    </p>
                  </div>
                </div>
              )}

              {selectedRideDetails.destination && (
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <FaMapMarkerAlt className="text-red-600 text-xl" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-500 font-medium">
                      DESTINATION
                    </p>
                    <p className="text-gray-800 font-medium mt-1">
                      {selectedRideDetails.destination?.address || "N/A"}
                    </p>
                  </div>
                </div>
              )}

              {/* Driver Information */}
              {selectedRideDetails.driver && (
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4">
                  {console.log("Test: ", selectedRideDetails.driver)}
                  <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <FaUser className="text-blue-600" />
                    Driver Details
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-gray-500">Name.</p>
                      <p className="font-medium text-gray-800">
                        {selectedRideDetails.driver.fullName || "N/A"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Phone No.</p>
                      <p className="font-medium text-gray-800">
                        {selectedRideDetails.driver.phoneNumber || "N/A"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Plate Number.</p>
                      <p className="font-medium text-gray-800">
                        {selectedRideDetails.driver.vehicleNumber || "N/A"}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Timeline */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <MdAccessTime />
                  Ride Timeline
                </h3>
                <div className="space-y-2">
                  {selectedRideDetails.createdAt && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Created:</span>
                      <span className="font-medium">
                        {formatDate(selectedRideDetails.createdAt)}
                      </span>
                    </div>
                  )}
                  {selectedRideDetails.updatedAt &&
                    selectedRideDetails.updatedAt !==
                      selectedRideDetails.createdAt && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Last Updated:</span>
                        <span className="font-medium">
                          {formatDate(selectedRideDetails.updatedAt)}
                        </span>
                      </div>
                    )}
                </div>
              </div>

              {/* Fare Details */}
              {selectedRideDetails.fare && (
                <div className="bg-green-50 rounded-xl p-4">
                  <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <MdMoney />
                    Payment Summary
                  </h3>
                  <div className="space-y-2">
                    {typeof selectedRideDetails.fare === "object" ? (
                      <>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Base Fare:</span>
                          <span className="font-medium flex items-center gap-1">
                            <FaRupeeSign size={12} />
                            {selectedRideDetails.fare.baseFare?.toFixed(2) || 0}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Distance Fare:</span>
                          <span className="font-medium flex items-center gap-1">
                            <FaRupeeSign size={12} />
                            {selectedRideDetails.fare.distanceFare?.toFixed(
                              2,
                            ) || 0}
                          </span>
                        </div>
                        {selectedRideDetails.fare.timeFare > 0 && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Time Fare:</span>
                            <span className="font-medium flex items-center gap-1">
                              <FaRupeeSign size={12} />
                              {selectedRideDetails.fare.timeFare?.toFixed(2) ||
                                0}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between pt-2 border-t border-green-200">
                          <span className="font-semibold">Total Fare:</span>
                          <span className="font-bold text-lg text-green-600 flex items-center gap-1">
                            <FaRupeeSign size={14} />
                            {selectedRideDetails.fare.totalFare?.toFixed(2) ||
                              0}
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="flex justify-between">
                        <span className="font-semibold">Total Fare:</span>
                        <span className="font-bold text-lg text-green-600 flex items-center gap-1">
                          <FaRupeeSign size={14} />
                          {selectedRideDetails.fare}
                        </span>
                      </div>
                    )}

                    {selectedRideDetails.paymentStatus && (
                      <div className="flex justify-between text-sm mt-2">
                        <span className="text-gray-500">Payment Status:</span>
                        <span
                          className={`font-medium ${
                            selectedRideDetails.paymentStatus === "Paid"
                              ? "text-green-600"
                              : "text-yellow-600"
                          }`}
                        >
                          {selectedRideDetails.paymentStatus}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Additional Info */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <MdPerson />
                  Additional Information
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Route ID:</span>
                    <span className="font-mono text-xs">
                      {selectedRideDetails.route || "N/A"}
                    </span>
                  </div>
                  {selectedRideDetails.rejectedBy &&
                    selectedRideDetails.rejectedBy.length > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Rejected By:</span>
                        <span className="font-medium">
                          {selectedRideDetails.rejectedBy.length} driver(s)
                        </span>
                      </div>
                    )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rating Modal */}
      {showRatingModal && selectedRideForRating && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          style={{ backdropFilter: "blur(4px)" }}
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full animate-fadeIn">
            <div className="border-b border-gray-200 px-6 py-5">
              <h2 className="text-2xl font-bold text-gray-800 text-center">
                Rate Your Driver
              </h2>
            </div>

            <div className="p-6">
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <MdStar className="text-white text-4xl" />
                </div>
                <p className="text-gray-700 font-medium">
                  How was your ride experience?
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Ride #{selectedRideForRating._id?.slice(-8)}
                </p>
              </div>

              <div className="flex justify-center gap-2 mb-6">
                {renderStars(
                  ratingData.rating,
                  true,
                  (rating) => {
                    setRatingData({ ...ratingData, rating });
                  },
                  setHoverRating,
                )}
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Share your feedback (Optional)
                </label>
                <textarea
                  value={ratingData.feedback}
                  onChange={(e) =>
                    setRatingData({ ...ratingData, feedback: e.target.value })
                  }
                  rows="4"
                  placeholder="Tell us about your experience with the driver..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all resize-none"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowRatingModal(false);
                    setRatingData({ rating: 0, feedback: "" });
                    setSelectedRideForRating(null);
                  }}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-all duration-200 font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRateDriver}
                  disabled={isSubmitting}
                  className="flex-1 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white px-4 py-3 rounded-xl hover:from-yellow-600 hover:to-yellow-700 transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Submitting...
                    </>
                  ) : (
                    <>
                      <MdStar size={18} />
                      Submit Rating
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
      `}</style>
    </div>
  );
};

export default RideManagement;

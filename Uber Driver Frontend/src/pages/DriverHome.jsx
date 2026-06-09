import { useEffect, useState } from "react";
import { socket } from "../socket/socket";
import RideRequestCard from "../components/RideRequestCard";

function DriverHome() {
  const DriverID = JSON.parse(sessionStorage.getItem("driver"))._id;

  const [rideData, setRideData] = useState(null);
  const [liveLocation, setLiveLocation] = useState(null);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition((data) =>
      setLiveLocation(data.coords)
    );

    socket.on("connect", () => {
      console.log("Socket Connected:", socket.id);
    });

    socket.emit("driver:online", DriverID);

    socket.on("newRideRequest", (data) => {
      console.log("NEW RIDE RECEIVED", data);
      setRideData(data);
    });

    return () => {
      socket.off("newRideRequest");
    };
  }, [DriverID]);

  function handleAccept(rideId) {

    console.log("Accepted");
    //console.log("rideId & Driver: ",rideId,DriverID);
    socket.emit("driver:accept", {
      rideId,
      DriverID,
    });

    setRideData(null);
    DriverLiveTracking(rideId,DriverID);
  }

  function handleReject(rideId) {

    console.log("rideId & Driver: ",rideId,DriverID);
    socket.emit("driver:reject", {
      rideId,
      DriverID,
    });

    setRideData(null);
  }

  function DriverLiveTracking(rideId,DriverID) {
    if (!liveLocation) return;

    socket.emit("driver:location", {
      lng: liveLocation.longitude,
      lat: liveLocation.latitude,
      rideId,
      DriverID
    });
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-black text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">
              🚖 Driver Dashboard
            </h1>
            <p className="text-gray-300 text-sm">
              Welcome back, Driver
            </p>
          </div>

          <div className="flex items-center gap-2 bg-green-600 px-4 py-2 rounded-full">
            <div className="w-3 h-3 rounded-full bg-white animate-pulse"></div>
            <span className="font-medium">Online</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
          <div className="bg-white shadow rounded-2xl p-5">
            <h3 className="text-gray-500 text-sm">
              Driver Status
            </h3>
            <p className="text-2xl font-bold text-green-600">
              Online
            </p>
          </div>

          <div className="bg-white shadow rounded-2xl p-5">
            <h3 className="text-gray-500 text-sm">
              Current Ride
            </h3>
            <p className="text-2xl font-bold">
              {rideData ? "1 Active" : "No Ride"}
            </p>
          </div>

          <div className="bg-white shadow rounded-2xl p-5">
            <h3 className="text-gray-500 text-sm">
              Location Status
            </h3>
            <p className="text-2xl font-bold text-blue-600">
              {liveLocation ? "Live" : "Fetching..."}
            </p>
          </div>
        </div>

        {/* Ride Request Section */}
        <div className="bg-white rounded-3xl shadow-lg p-6 relative">
          <h2 className="text-2xl font-bold mb-4">
            Incoming Ride Requests
          </h2>

          {!rideData ? (
            <div className="text-center py-16">
              <p className="text-gray-500 text-lg">
                No ride requests available
              </p>
            </div>
          ) : (
            <div className="border rounded-2xl p-4 bg-yellow-50 border-yellow-200">
              <RideRequestCard
                ride={rideData}
                onAccept={handleAccept}
                onReject={handleReject}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DriverHome;
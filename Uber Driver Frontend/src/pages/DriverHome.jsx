import { io } from "socket.io-client";
import { useEffect } from "react";
import { socket } from "../socket/socket";
import RideRequestCard from "../components/RideRequestCard";
import { useState } from "react";


function DriverHome() {
  const [rideData, setRideData] = useState(null);
  const [driverId, setDriverId] = useState("6a17ee349c43fd4a4ce67c6b");
  const [liveLocation, setLiveLocation] = useState(null);
  useEffect(() => {

    
    navigator.geolocation.getCurrentPosition((data)=> setLiveLocation(data.coords));
  //   socket.on("testSocket", (data) => {
  //   console.log(data);
  // });
    socket.on("connection", () => {
      console.log("Socket Connected:", socket.id);
    });

    socket.emit("ride:accepted",{})

    socket.emit("driver:online",driverId)


    socket.on("newRideRequest", (data) => {
      console.log("NEW RIDE RECEIVED", data);

      // alert("New Ride Request");
      setRideData(data)
    });

    return () => {
      socket.off("newRideRequest");
    };
  }, []);

  function handleAccept(rideId){
    socket.emit("driver:accept",{
      rideId,
      driverId
    })
    setRideData(null)

    DriverLiveTracking(rideId)
  }
  function handleReject(rideId){
    socket.emit("driver:reject",{
      rideId,
      driverId
    })
    setRideData(null)
  }

  function DriverLiveTracking(rideId){
    socket.emit("driver:location",
      {
        lng: liveLocation.longitude,
        lat: liveLocation.latitude,
        rideId

      }
    )
  }

   return (
    <div>
      <h1>
        Driver Dashboard
      </h1>

      {rideData && (
        <RideRequestCard
         ride={rideData}
        onAccept={
          handleAccept
        }
        onReject={
          handleReject
        }
        />
      )}
    </div>
  );
};

export default DriverHome;
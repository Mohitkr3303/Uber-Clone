import { io } from "socket.io-client";
import { useEffect } from "react";
import { socket } from "./socket/socket";


function DriverHome() {
  useEffect(() => {
    
    // navigator.geolocation.getCurrentPosition((data)=> console.log(data));
  //   socket.on("testSocket", (data) => {
  //   console.log(data);
  // });
    socket.on("connection", () => {
      console.log("Socket Connected:", socket.id);
    });

    socket.emit("driver:online","6a17ee349c43fd4a4ce67c6b")


    socket.on("newRideRequest", (data) => {
      console.log("NEW RIDE RECEIVED", data);

      alert("New Ride Request");
    });

    return () => {
      socket.off("newRideRequest");
    };
  }, []);

  return <div>Driver Dashboard</div>;
}

export default DriverHome;
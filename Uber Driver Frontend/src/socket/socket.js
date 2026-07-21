import { io } from "socket.io-client";

export const socket = io(
  "https://ride-app-backend-uydz.onrender.com",
  {
    transports: ["websocket"],
    autoConnect: true,
  }
);
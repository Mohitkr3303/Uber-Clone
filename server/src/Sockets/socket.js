import { Server } from "socket.io";
import { ApiError } from "../Utils/ApiError.js";


let io;

export const initSocket = (server)=>{
    io = new Server(server,{
        cors: {
      origin: "*",
    },
    connectionStateRecovery: {}
    })

    io.on("connection",(socket)=>{
        console.log("Connected :", socket.id);
    })

    return io;
}


export const getIO = ()=>{
    if(!io) throw new Error("Socket.IO not initialized");

    return io;
}
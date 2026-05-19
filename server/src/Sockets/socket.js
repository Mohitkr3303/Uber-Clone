import { ApiError } from "../Utils/ApiError.js";

let io;
export const initializeSocket = (server)=>{
    io = server
}

export const getIO = ()=>{
    if(!io) throw new ApiError(500,"Socket.io not initialized")

    return io;
}
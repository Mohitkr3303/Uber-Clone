import { User } from "../Models/User.model.js";
import { ApiError } from "../Utils/ApiError.js";
import { AsyncHandler } from "../Utils/asyncHandler.js";
import jwt from "jsonwebtoken";

export const verifyJWT = AsyncHandler(async (req,_,next)=>{
    try {
        const getAccessToken = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ","")
    
        if(!getAccessToken) throw new ApiError(401,"Unauthorized Request");
    
        const DecodedToken = jwt.verify(getAccessToken,process.env.ACCESS_TOKEN_SECRET);
    
        const user = await User.findById(DecodedToken?._id).select("-password -refreshToken");
    
        if(!user) throw new ApiError(401,"Invalid Access Token");
    
        req.user = user;
        next()
    } catch (error) {
        throw new ApiError(401,error?.message || "Token Expired")
    }

})
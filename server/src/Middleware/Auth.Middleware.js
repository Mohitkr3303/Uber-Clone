import { Driver } from "../Models/driver.model.js";
import { User } from "../Models/User.model.js";
import { ApiError } from "../Utils/ApiError.js";
import { AsyncHandler } from "../Utils/asyncHandler.js";
import jwt from "jsonwebtoken";

export const verifyJWT = AsyncHandler(async (req,_,next)=>{
    try {
        const getAccessToken = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ","")
         console.log("Cookie Header:", req.headers.cookie);
         console.log("cookies: ",req.cookies)
         console.log("getCustomerAccessToken: ",getAccessToken)
    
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

export const driverVerifyJWT = AsyncHandler(async(req,_,next)=>{
    try {
        const getDriverAccessToken = req.cookies?.driverAccessToken || req.header("Authorization")?.replace("Bearer ", "");

        console.log("getDriverAccessToken: ",getDriverAccessToken)
    
        if(!getDriverAccessToken) throw new ApiError(401,"Unauthorized Request");
    
        const decodeToken = jwt.verify(getDriverAccessToken,process.env.DRIVER_ACCESS_TOKEN_SECRET)
    
        const driver = await Driver.findById(decodeToken?._id).select("-password -refreshToken");

        console.log("driver: ",driver)
    
        if(!driver) throw new ApiError(401,"Invalid Access Token");
    
        req.driver = driver;
    
        next()
    } catch (error) {
        throw new ApiError(401,error?.message || "Token Expired")
    }
})
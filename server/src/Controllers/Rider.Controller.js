import { AsyncHandler } from "../Utils/asyncHandler.js";
import { ApiError } from "../Utils/ApiError.js";
import { User } from "../Models/User.model.js";
import { ApiResponse } from "../Utils/ApiResponse.js";
import JWT from "jsonwebtoken";
import { uploadOnCloudinary } from "../Utils/CloudinaryUpload.js";
import { SavedLocation } from "../Models/savedLocation.model.js";
import { RiderRequest } from "../Models/requestRide.model.js";
import { RideDetails } from "../Models/rideDetails.model.js";

const generate_Access_Refresh_Token = async (userId) => {
  try {
    const findUser = await User.findById(userId);

    if (!findUser)
      throw new ApiError(500, "Something went wrong while find user Id");

    const refreshToken = await findUser.generateRefreshToken();
    const accessToken = await findUser.generateAccessToken();

    findUser.refreshToken = refreshToken;

    await findUser.save({ validateBeforeSave: false });

    return {
      refreshToken,
      accessToken,
    };
  } catch (error) {
    throw new ApiError(
      505,
      "Something went wrong while generating refresh and access token",
    );
  }
};

export const registerUser = AsyncHandler(async (req, res) => {
  // get information
  // check input is not empty
  // check user not already exist
  // create Rider Object - Create Entry in DB
  // save in databse

  const { fullName, password, email, phoneNumber } = req.body;

  // validation
  if (
    [fullName, email, password, phoneNumber].some(
      (field) => field.trim() === "",
    )
  )
    throw new ApiError(400, "All Fields Are Required");

  const UserExisted = await User.findOne({
    $or: [{ email }, { phoneNumber }],
  });

  if (UserExisted) throw new ApiError(400, "User is Already Existed");

  const storeUser = await User.create({
    fullName,
    email,
    password,
    phoneNumber,
  });

  const newUser = await User.findById(storeUser._id).select(
    "-password -refreshToken",
  );

  if (!newUser) throw new ApiError(500, "User Can't Create Successfully");

  console.log("newUser: ", newUser);

  return res
    .status(201)
    .json(new ApiResponse(201, newUser, "New User Create Successfully"));
});

export const loginUser = AsyncHandler(async (req, res) => {
  // get Data From User
  // check field is not empty
  // check in database
  // check password
  // access and refresh token
  // send cookies

  const { phoneNumber, password, email } = req.body;

  if (!(email || phoneNumber))
    throw new ApiError(400, "Phone Number Or gmail is required");

  const FindUserIn_DB = await User.findOne({
    $or: [{ email }, { phoneNumber }],
  });

  if (!FindUserIn_DB) throw new ApiError(404, "User Is Don't have Account");

  const checkPassword = await FindUserIn_DB.isPasswordCorrect(password);

  if (!checkPassword) throw new ApiError(401, "Your Password is Incorrect");

  const { accessToken, refreshToken } = await generate_Access_Refresh_Token(
    FindUserIn_DB._id,
  );

  const getLoggedInUser = await User.findById(FindUserIn_DB._id).select(
    "-password -refreshToken",
  );

  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiResponse(
        200,
        {
          user: getLoggedInUser,
          accessToken,
          refreshToken,
        },
        "User Logged In Successfully",
      ),
    );
});

export const logOutUser = AsyncHandler(async (req, res) => {
  const findUser = req.user?._id;

  await User.findByIdAndUpdate(
    findUser,
    {
      $unset: {
        refreshToken: 1,
      },
    },
    {
      new: true,
    },
  );

  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User Logout Successfully"));
});

export const refreshAccessToken = AsyncHandler(async (req, res) => {
  const incomingRefreshToken =
    req.cookie?.refreshToken || req.body.refreshToken;

  if (!incomingRefreshToken) throw new ApiError(400, "Unauthorized Request");

  const decodedRefreshToken = JWT.verify(
    incomingRefreshToken,
    process.env.REFRESH_TOKEN_SECRET,
  );

  const findUser = await User.findById(decodedRefreshToken._id);

  if (!findUser) throw new ApiError(401, "Invalid Refresh");

  if (incomingRefreshToken !== findUser?.refreshToken)
    throw new ApiError(402, "Refresh Token is Not Matched");

  const { accessToken, new_refreshToken } = await generate_Access_Refresh_Token(
    findUser._id,
  );

  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", new_refreshToken, options)
    .json(
      new ApiResponse(
        200,
        {
          accessToken,
          new_refreshToken,
        },
        "Refresh And Access Token Updated",
      ),
    );
});

export const changesCurrentPassword = AsyncHandler(async (req, res) => {
  const { oldPassword, newPassword, confPassword } = req.body;

  if (newPassword !== confPassword)
    throw new ApiError(400, "New Password and Confirm Password Not Matched");

  const getUser = req.user?._id;

  if (!getUser) throw new ApiError(400, "Invalid User");

  const findUser = await User.findById(getUser);

  if (!findUser) throw new ApiError(401, "Invalid User");

  const checkPassword = await findUser.isPasswordCorrect(oldPassword);

  if (!checkPassword) throw new ApiError(400, "Enter Correct Password");

  findUser.password = newPassword;

  const checkSavedPassword = await findUser.save({ validateBeforeSave: false });

  if (!checkSavedPassword)
    throw new ApiError(500, "Something went wrong while update password");

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password Changed Successfully"));
});

export const getCurrentUser = AsyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, req.user, "Get Current User Successfully"));
});

export const updateAccountDetails = AsyncHandler(async (req, res) => {
  const { email, fullName } = req.body;
  const getUser = req.user?._id;

  const updatedFields = {};

  if (fullName?.trim()) {
    updatedFields.fullName = fullName;
  }

  if (email?.trim()) {
    updatedFields.email = email;
  }

  if (Object.keys(updatedFields).length === 0)
    throw new ApiError(400, "At least one field is required");

  const UpdatedUser = await User.findByIdAndUpdate(
    getUser,
    {
      $set: updatedFields,
    },
    {
      new: true,
    },
  ).select("-password -refreshToken");

  return res
    .status(200)
    .json(new ApiResponse(200, UpdatedUser, "User Data Updated Successfully"));
});

export const uploadProfilePicture = AsyncHandler(async (req, res) => {
  const profileImg = req.file?.path;

  if (!profileImg) throw new ApiError(400, "Profile Image is required");

  const UpdatedProfileImage = await uploadOnCloudinary(profileImg);

  if (!UpdatedProfileImage)
    throw new ApiError(
      500,
      "Something went wrong while uploading image on Cloudinary",
    );

  const getUser = req.user?._id;

  if (!getUser) throw new ApiError(400, "Can't find User Id");

  const findUser = await User.findById(getUser);

  findUser.profileImg = UpdatedProfileImage?.secure_url;

  await findUser.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Profile Image Updated Successfully"));
});

export const deleteAccount = AsyncHandler(async (req, res) => {
  const getUser = req.user?._id;

  if (!getUser) throw new ApiError(400, "User is Unauthorized");

  const findUser = await User.findByIdAndDelete(getUser);

  if (!findUser) throw new ApiError(500, "Can't Find User");

  return res
    .status(200)
    .json(new ApiResponse(200, "User Deleted Successfully"));
});

export const addSavedLocation = AsyncHandler(async (req, res) => {
  const { label, address, lng, lat } = req.body;

  if (!address && (!lat || !lng)) {
    throw new ApiError(400, "Provide address OR latitude & longitude");
  }

  const getUser = req.user?._id;

  if (!getUser) throw new ApiError(400, "User is Unauthorized");

  const storeAddress = await SavedLocation.create({
    user: getUser,
    label,
    address,
    lat,
    lng,
  });

  if (!storeAddress)
    throw new ApiError(
      500,
      "Something went wrong while saving address in database",
    );

  const findUser = await SavedLocation.findById(storeAddress._id);

  if (!findUser) throw new ApiError(404, "Can't find Saved Address");

  return res
    .status(200)
    .json(new ApiResponse(200, findUser, "Address Saved Successfully"));
});

export const getSavedLocations = AsyncHandler(async (req, res) => {
  const getUser = req.user?._id;

  if (!getUser) throw new ApiError(400, "User is Unauthorized");

  const getAddress = await SavedLocation.find({ user: getUser });

  if (!getAddress) {
    return res
      .status(200)
      .json(new ApiResponse(200, [], "No saved locations found"));
  }

  return res
    .status(200)
    .json(new ApiResponse(200, getAddress, "Saved locations fetched"));
});

export const updateSavedLocation = AsyncHandler(async (req, res) => {
  const { label, lng, lat, address } = req.body;
  const getUser = req.user?._id;
  const { locationId } = req?.params;

  if (!getUser) throw new ApiError(400, "User is Unauthorized");

  const updatedFields = {};

  if (lat !== undefined && lng !== undefined) {
    updatedFields.lat = lat;
    updatedFields.lng = lng;
  }

  if (address !== "") {
    updatedFields.address = address;
  }

  if (label !== "") {
    updatedFields.label = label;
  }

  if (Object.keys(updatedFields).length === 0)
    throw new ApiError(400, "At least one field is required");

  const findUser = await SavedLocation.findByIdAndUpdate(
    {
      _id: locationId,
      user: getUser,
    },
    {
      $set: updatedFields,
    },
    {
      new: true,
    },
  );

  if (!findUser)
    throw new ApiError(404, "Unable to Update Address in database");

  return res
    .status(200)
    .json(new ApiResponse(200, findUser, "Address Update Successfully"));
});

export const deleteSavedLocation = AsyncHandler(async (req, res) => {
  const { locationId } = req?.params;

  if (!locationId) throw new ApiError(400, "Unable to find Location Id");

  const getUser = req?.user?._id;

  if (!getUser) throw new ApiError(400, "User is Unauthorized");

  const deleteAddress = await SavedLocation.findByIdAndDelete({
    user: getUser,
    _id: locationId,
  });

  if (!deleteAddress)
    throw new ApiError(400, "unable to delete Address from database");

  return res
    .status(200)
    .json(
      new ApiResponse(200, deleteAddress, "Saved Address Delete Successfully"),
    );
});

export const requestRide = AsyncHandler(async (req, res) => {

   const getUser = req.user?._id;

  if (!getUser) throw new ApiError(400, "User is Unauthorized");
  const googleData = req.body;

  const route = googleData.routes[0];
  const leg = route.legs[0];

  const routeData = {
    user: getUser,
    summary: route.summary,

    distance: leg.distance,
    duration: leg.duration,

    pickup: {
      address: leg.start_address,
      location: {
        type: "Point",
        coordinates: {
          lng:leg.start_location.lng, 
          lat: leg.start_location.lat
        },
      },
    },

    destination: {
      address: leg.end_address,
      location: {
        type: "Point",
        coordinates: {
          lng:leg.end_location.lng,
          lat:leg.end_location.lat
        },
      },
    },

    polyline: route.overview_polyline.points,
  };

  const savedRoute = await RiderRequest.create(routeData);

  if(!savedRoute) throw new ApiError(400,"Unable to store Request Data");

  const distanceFare = (leg.distance?.value / 1000) * 12

  const RideDetailsData = await RideDetails.create({
    user: getUser,
    route: routeData._id,
    fare: {
      baseFare: 50,
      distanceFare,
      timeFare: 0,
      totalFare: 50 + distanceFare + 0
    },
    status: "searching"
  });

  if(!RideDetailsData) throw new ApiError(400,"Unable to store Ride Detail Data");

  return res
  .status(200)
  .json(new ApiResponse(200,{savedRoute,RideDetailsData},"Ride Request is Successfully"));
});

export const cancelRide = AsyncHandler(async(req,res)=>{
  const getUser = req.user?._id;

  if (!getUser) throw new ApiError(400, "User is Unauthorized");

  const {locationId} = req?.params;

  if (!locationId) throw new ApiError(400, "Unable to find Location Id");

  const findUser = await RiderRequest.findByIdAndUpdate(
    {
      user: getUser,
      _id: locationId
    },
    {
      $set:{
        status: "cancelled"
      }
    },
    {
      new: true
    }
  )

  if(!findUser) throw new ApiError(400,"Can't find User in Database");

  return res
  .status(200)
  .json(
    new ApiResponse(200,findUser,"Rider Cancel Successfully")
  )


})

export const getActiveRide = AsyncHandler(async (req,res)=>{
  const getUser = req.user?._id;
  if (!getUser) throw new ApiError(400, "User is Unauthorized");

  const findUser = await RideDetails.findOne({
    user: getUser,
    status: {
      $in: ["requested", "accepted", "arriving", "started"],
    }
  })

  if(findUser){
  return res
  .status(200)
  .json(
    new ApiResponse(200,findUser,"Rider is Active")
  )
  }

  return res
  .status(200)
  .json(
    new ApiResponse(200,{},"Rider is Not Active")
  )

})

export const getRideHistory = AsyncHandler(async(req,res)=>{
  const getUser = req.user?._id;

  if (!getUser) throw new ApiError(400, "User is Unauthorized");
  const savedRoute = await RiderRequest.find({
    user: getUser
  })

  if (!savedRoute) {
    return res
      .status(200)
      .json(new ApiResponse(200, [], "No saved locations found"));
  }

  return res
  .status(200)
  .json(
    new ApiResponse(200,savedRoute,"Get User History Successfully")
  )
})

export const getRideDetails = AsyncHandler(async(req,res)=>{
  const getUser = req.user?._id;

  if (!getUser) throw new ApiError(400, "User is Unauthorized");

  const {locationId} = req?.params;

  if (!locationId) throw new ApiError(400, "Unable to find Location Id");

  const findDetails = await RideDetails.find({
    user: getUser,
    route: locationId
  });

  if(!findDetails) throw new ApiError(400,"Can't find User in Database");

  return res
  .status(200)
  .json(
    new ApiResponse(200,findDetails,"Ride Detail Fetch Successfully")
  )
})

export const estimateRideFare = AsyncHandler(async (req,res)=>{
  
})

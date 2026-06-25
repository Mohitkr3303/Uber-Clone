import { AsyncHandler } from "../Utils/asyncHandler.js";
import { ApiError } from "../Utils/ApiError.js";
import { User } from "../Models/User.model.js";
import { ApiResponse } from "../Utils/ApiResponse.js";
import JWT from "jsonwebtoken";
import { uploadOnCloudinary } from "../Utils/CloudinaryUpload.js";
import { RiderRequest } from "../Models/requestRide.model.js";
import { RideDetails } from "../Models/rideDetails.model.js";
import { Payment } from "../Models/payment.model.js";
import { RideRating } from "../Models/rideRating_Feedback.model.js";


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
      (field) => field === ""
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

  const createPaymentMethod = await Payment.create({
    user: newUser._id,
    type:"cash",
    provider: "cash",
    isDefault: true
  })

  if(!createPaymentMethod) throw new ApiError(500,"Something Went Wrong While Save Default Payment Method")

  return res
    .status(201)
    .json(new ApiResponse(201, {newUser,createPaymentMethod}, "New User Create Successfully"));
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
    secure: false, // localhost
  };

  console.log("accessToken", accessToken);
  console.log("refreshToken", refreshToken);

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
    secure: false,
  };

  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User Logout Successfully"));
});

export const refreshAccessToken = AsyncHandler(async (req, res) => {
  const incomingRefreshToken =
    req.cookies.refreshToken || req.body.refreshToken;

  if (!incomingRefreshToken) throw new ApiError(400, "Unauthorized Request");

  const decodedRefreshToken = JWT.verify(
    incomingRefreshToken,
    process.env.REFRESH_TOKEN_SECRET,
  );

  const findUser = await User.findById(decodedRefreshToken._id);

  if (!findUser) throw new ApiError(401, "Invalid Refresh");

  if (incomingRefreshToken !== findUser?.refreshToken)
    throw new ApiError(402, "Refresh Token is Not Matched");

  const { accessToken, refreshToken } = await generate_Access_Refresh_Token(
    findUser._id,
  );

  const options = {
    httpOnly: true,
    secure: false, // localhost
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiResponse(
        200,
        {
          accessToken,
          refreshToken,
        },
        "Refresh And Access Token Updated",
      ),
    );
});
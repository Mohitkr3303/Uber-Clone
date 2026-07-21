import { AsyncHandler } from "../Utils/AsyncHandler.js";
import { ApiError } from "../Utils/ApiError.js";
import { User } from "../Models/User.model.js";
import { ApiResponse } from "../Utils/ApiResponse.js";
import JWT from "jsonwebtoken";
import { uploadOnCloudinary } from "../Utils/CloudinaryUpload.js";
import { RiderRequest } from "../Models/requestRide.model.js";
import { RideDetails } from "../Models/rideDetails.model.js";
import { Payment } from "../Models/payment.model.js";
import { RideRating } from "../Models/rideRating_Feedback.model.js";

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

  const options = {
    httpOnly: true,
    secure: true,
    sameSite: "None",
  };

  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, "User Deleted Successfully"));
});

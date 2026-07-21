import { Driver } from "../Models/driver.model.js";
import { ApiError } from "../Utils/ApiError.js";
import { ApiResponse } from "../Utils/ApiResponse.js";
import { AsyncHandler } from "../Utils/AsyncHandler.js";
import { uploadOnCloudinary } from "../Utils/CloudinaryUpload.js";

export const getCurrentDriver = AsyncHandler(async (req, res) => {
  if (!req?.driver) throw new ApiError(500, "Get Current Driver Error");
  return res
    .status(200)
    .json(new ApiResponse(200, req?.driver, "Get Current User"));
});

export const updateDriverDetails = AsyncHandler(async (req, res) => {
  const driver = req?.driver;

  if (!driver) throw new ApiError(402, "Unauthorize Request");
  const selfie = req.file?.path;

  const { fullName, phoneNumber, email } = req.body;

  const updatedDriverData = {};

  if (fullName?.trim()) {
    updatedDriverData.fullName = fullName;
  }

  if (phoneNumber?.trim()) {
    updatedDriverData.phoneNumber = phoneNumber;
  }
  if (email?.trim()) {
    updatedDriverData.email = email;
  }

  if (selfie) {
    const cloudinaryResponse = await uploadOnCloudinary(selfie);
    updatedDriverData.selfie = cloudinaryResponse.secure_url;
  }

  const FindUser = await Driver.findByIdAndUpdate(
    driver._id,
    {
      $set: updatedDriverData,
    },
    {
      new: true,
    },
  );

  return res
    .status(200)
    .json(
      new ApiResponse(200, FindUser, "Driver Details Updated Successfully"),
    );
});

export const changeCurrentPassword = AsyncHandler(async (req, res) => {
  const driver = req?.driver;

  if (!driver) throw new ApiError(402, "Unauthorize Request");

  const { oldPassword, newPassword, confPassword } = req.body;

  if (newPassword !== confPassword)
    throw new ApiError(400, "New Password and Confirm Password Not Matched");

  const findUser = await Driver.findById(driver._id);

  if (!findUser) throw new ApiError(401, "Driver Not Found");

  const checkPassword = await findUser.isPasswordCorrect(oldPassword);

  if (!checkPassword) throw new ApiError(401, "Password is Not Correct");

  findUser.password = confPassword;

  const updatePassword = await findUser.save({ validateBeforeSave: false });

  if (!updatePassword) throw new ApiError(401, "Password Not get Updated");

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password Changed Successfully"));
});

export const deleteDriverAccount = AsyncHandler(async (req, res) => {
  const driver = req?.driver;

  if (!driver) throw new ApiError(402, "Unauthorize Request");

  const findUser = await Driver.findByIdAndDelete(driver?._id);

  if (!findUser) throw new ApiError(500, "Can't Find Driver to Delete Account");

  const option = {
    httpOnly: true,
    secure: true,
sameSite: "None",
  };

  return res
    .status(200)
    .clearCookie(driverRefreshToken, option)
    .clearCookie(driverAccessToken, option)
    .json(new ApiResponse(200, {}, "Driver Account Delete Successfully"));
});

import { AsyncHandler } from "../Utils/AsyncHandler.js";
import { ApiError } from "../Utils/ApiError.js";
import { ApiResponse } from "../Utils/ApiResponse.js";
import { isValidNumber } from "aadhaar-validator";
import { createWorker } from "tesseract.js";
import { Driver } from "../Models/driver.model.js";
import { uploadOnCloudinary } from "../Utils/CloudinaryUpload.js";
import { worker } from "../../app.js";
import jwt from "jsonwebtoken";

const generate_Access_And_Refresh_Token_Driver = async (userId) => {
  try {
    const getUser = await Driver.findById(userId);

    const generateRefreshToken = await getUser.generateRefreshToken();
    const generateAccessToken = await getUser.generateAccessToken();

    getUser.refreshToken = generateRefreshToken;

    await getUser.save({ validateBeforeSave: false });

    return {
      generateRefreshToken,
      generateAccessToken,
    };
  } catch (error) {
    throw new ApiError(
      505,
      "Something went wrong while generating refresh and access token",
    );
  }
};

export const registerDriver = AsyncHandler(async (req, res) => {
  const {
    fullName,
    phoneNumber,
    aadharNumber,
    password,
    email,
    vehicleNumber,
  } = req.body;

  const {
    selfie,
    aadharFrontImage,
    aadharBackImage,
    drivingLicense,
    vehicleRC,
    vehicleInsurance,
  } = req?.files;

  if (
    [fullName, phoneNumber, aadharNumber, password, email, vehicleNumber].some(
      (field) => field?.trim() == "",
    )
  )
    throw new ApiError(400, "All Fields Are Required");

  //   if (!/^\d{12}$/.test(aadharNumber))
  //   throw new ApiError(400,"Invalid Aadhaar format");

  // if (!isValidNumber(aadharNumber))
  //   throw new ApiError(400,"Aadhaar checksum invalid");

  // const ret = await worker.recognize(
  //   aadharFrontImage[0].path
  // );

  //   const extractedText =
  //   ret.data.text.replace(/\s/g, "");

  // if (!extractedText.includes(aadharNumber))
  //   throw new ApiError(400,"Aadhaar does not match image");

  if (
    !selfie?.[0]?.path ||
    !aadharFrontImage?.[0]?.path ||
    !aadharBackImage?.[0]?.path ||
    !drivingLicense?.[0]?.path ||
    !vehicleRC?.[0]?.path ||
    !vehicleInsurance?.[0]?.path
  )
    throw new ApiError(400, "All documents are required");

  const [
    uploadSelfie,
    uploadAadharFrontImage,
    uploadAadharBackImage,
    uploadDrivingLicense,
    uploadVehicleRC,
    uploadVehicleInsurance,
  ] = await Promise.all([
    uploadOnCloudinary(selfie[0].path),
    uploadOnCloudinary(aadharFrontImage[0].path),
    uploadOnCloudinary(aadharBackImage[0].path),
    uploadOnCloudinary(drivingLicense[0].path),
    uploadOnCloudinary(vehicleRC[0].path),
    uploadOnCloudinary(vehicleInsurance[0].path),
  ]);

  const driverAlreadyExist = await Driver.findOne({
    $or: [{ aadharNumber }, { phoneNumber }],
  });

  if (driverAlreadyExist) throw new ApiError(400, "Driver Already Exist");

  const createDriver = await Driver.create({
    fullName,
    password,
    phoneNumber,
    email,
    vehicleNumber,
    aadharNumber: "XXXX XXXX " + aadharNumber.slice(-4),
    selfie: uploadSelfie?.secure_url,
    aadharFrontImage: uploadAadharFrontImage?.secure_url,
    aadharBackImage: uploadAadharBackImage?.secure_url,
    drivingLicense: uploadDrivingLicense?.secure_url,
    vehicleRC: uploadVehicleRC?.secure_url,
    vehicleInsurance: uploadVehicleInsurance?.secure_url,
  });

  const findUser = await Driver.findById(createDriver._id).select(
    "-password -refreshToken",
  );

  if (!findUser) throw new ApiError(400, "Unable to Register User");

  return res
    .status(200)
    .json(new ApiResponse(200, findUser, "Driver Register Successfully"));
});

export const loginDriver = AsyncHandler(async (req, res) => {
  const { driver_Password, driver_PhoneNumber } = req.body;

  if ([driver_Password, driver_PhoneNumber].some((field) => field == ""))
    throw new ApiError(400, "All Fields Are Required");

  const findUser = await Driver.findOne({ phoneNumber: driver_PhoneNumber });

  if (!findUser) throw new ApiError(400, "Phone Number is Incorrect");

  const checkPassword = await findUser.isPasswordCorrect(driver_Password);

  if (!checkPassword) throw new ApiError(400, "Password is Incorrect");

  const { generateAccessToken, generateRefreshToken } =
    await generate_Access_And_Refresh_Token_Driver(findUser?._id);

  const getLoggedInUser = await Driver.findById(findUser?._id).select(
    "-password -refreshToken",
  );

  const options = {
    httpOnly: true,
    secure: true,
    sameSite: "none", // or "None"
    path: "/",
  };

  return res
    .status(200)
    .cookie("driverAccessToken", generateAccessToken, options)
    .cookie("driverRefreshToken", generateRefreshToken, options)
    .json(new ApiResponse(200, getLoggedInUser, "Driver Login Successfully"));
});

export const logoutDriver = AsyncHandler(async (req, res) => {
  const driver = req?.driver;
  if (!driver) throw new ApiError(402, "Unauthorize Request");

  await Driver.findByIdAndUpdate(
    driver?._id,
    {
      $unset: {
        refreshToken: 1,
      },
    },
    {
      new: true,
    },
  );

  const option = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .clearCookie("driverRefreshToken", option)
    .clearCookie("driverAccessToken", option)
    .json(new ApiResponse(200, {}, "Driver Logout Successfully"));
});

export const refreshAccessToken = AsyncHandler(async (req, res) => {
  const driverRefreshToken =
    req.cookies?.driverRefreshToken ||
    req.header("Authorization")?.replace("Bearer ", "");

    console.log("Testing: ",driverRefreshToken);

  if (!driverRefreshToken) throw new ApiError(401, "Unauthorize Request");

  const decodedRefreshToken = jwt.verify(
    driverRefreshToken,
    process.env.DRIVER_REFRESH_TOKEN_SECRET,
  );

  if (!decodedRefreshToken) throw new ApiError(401, "");

  const findUser = await Driver.findById(decodedRefreshToken._id);

  if (!findUser) {
    throw new ApiError(401, "Driver not found");
  }

  if (findUser.refreshToken !== driverRefreshToken)
    throw new ApiError(402, "Refresh Token is Not Matched");

  const { generateAccessToken, generateRefreshToken } =
    await generate_Access_And_Refresh_Token_Driver(findUser._id);

  const refreshedDriver = await Driver.findById(findUser._id).select(
    "-password -refreshToken",
  );

  const options = {
    httpOnly: true,
    secure: true,
    sameSite: "none", // or "None"
    path: "/",
  };

  return res
    .status(200)
    .cookie("driverAccessToken", generateAccessToken, options)
    .cookie("driverRefreshToken", generateRefreshToken, options)
    .json(
      new ApiResponse(
        200,
        refreshedDriver,
        "Token Re-Generate Successfully",
      ),
    );
});

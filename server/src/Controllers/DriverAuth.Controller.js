import { AsyncHandler } from "../Utils/asyncHandler.js";
import { ApiError } from "../Utils/ApiError.js";
import { ApiResponse } from "../Utils/ApiResponse.js";
import { isValidNumber } from "aadhaar-validator";
import { createWorker } from "tesseract.js";
import { Driver } from "../Models/driver.model.js";
import { uploadOnCloudinary } from "../Utils/CloudinaryUpload.js";
import { worker } from "../../app.js";

const generate_Access_And_Refresh_Token_Driver = async(userId)=>{
  const getUser = await Driver.findById(userId)

  const generateAccessToken = Driver.generateRefreshToken();
  const generateAccessToken = Driver.generateRefreshToken();
}

export const registerDriver = AsyncHandler(async (req, res) => {
  const { fullName, phoneNumber, aadharNumber, password } = req.body;

  const {
    selfie,
    aadharFrontImage,
    aadharBackImage,
    drivingLicense,
    vehicleRC,
    vehicleInsurance,
  } = req?.files;

  if (
    [fullName, phoneNumber, aadharNumber, password].some(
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
) throw new ApiError(400, "All documents are required");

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

  console.log("newUser: ", findUser);

  return res
    .status(200)
    .json(new ApiResponse(200, findUser, "Driver Register Successfully"));
});


export const loginDriver = AsyncHandler(async(req,res)=>{
  
})

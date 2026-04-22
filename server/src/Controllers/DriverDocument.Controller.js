import { Driver } from "../Models/driver.model.js";
import { ApiError } from "../Utils/ApiError.js";
import { ApiResponse } from "../Utils/ApiResponse.js";
import { AsyncHandler } from "../Utils/asyncHandler.js";
import { uploadOnCloudinary } from "../Utils/CloudinaryUpload.js";

export const uploadDriverDocuments = AsyncHandler(async (req, res) => {
  const driver = req?.driver;

  if (!driver) throw new ApiError(402, "Unauthorize Request");

  const { vehicleRC, vehicleInsurance, drivingLicense } = req?.files;

  const updatedDriverData = {};

  if (vehicleRC?.[0]?.path) {
    updatedDriverData.vehicleRC = await uploadOnCloudinary(
      vehicleRC?.[0]?.path,
    );
  }

  if (vehicleInsurance?.[0]?.path) {
    updatedDriverData.vehicleInsurance = await uploadOnCloudinary(
      vehicleInsurance?.[0]?.path,
    );
  }

  if (drivingLicense?.[0]?.path) {
    updatedDriverData.drivingLicense = await uploadOnCloudinary(
      drivingLicense?.[0]?.path,
    );
  }

  const FindUser = await Driver.findByIdAndUpdate(
    driver?._id,
    {
      $set: {
        updatedDriverData,
      },
    },
    {
      new: true,
    },
  );

  return res
    .status(200)
    .json(
      new ApiResponse(200, FindUser, "Driver Document Updated Successfully"),
    );
});

export const getVerificationStatus = AsyncHandler(async (req, res) => {
  const driver = req?.driver;

  if (!driver) throw new ApiError(402, "Unauthorize Request");

  const findUser = await Driver.findById(driver._id);

  if (!findUser) throw new ApiError(400, "Invalid Driver");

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


  findUser.isVerified = true

  const verifiedStatus = await findUser.save({validateBeforeSave: false})

  if(!verifiedStatus) throw new ApiError(401,"Status Not Get Update");

  return res
  .status(200)
  .json(new ApiResponse(200,{},"Document Get Verified"))
});

export const verifyDriver = AsyncHandler(async(req,res)=>{
  
})

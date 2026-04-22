import { VehicleDetails } from "../Models/vehicle.model.js";
import { ApiError } from "../Utils/ApiError.js";
import { ApiResponse } from "../Utils/ApiResponse.js";
import { AsyncHandler } from "../Utils/asyncHandler.js";

export const addVehicleDetails = AsyncHandler(async (req, res) => {
  const { vehicleType, model, plateNumber, color, capacity } = req.body;

  const driver = req?.driver;

  if (!driver) throw new ApiError(402, "Unauthorize Request");

  if (
    [vehicleType, model, plateNumber, color, capacity].some(
      (field) => field?.trim() == "",
    )
  )
    throw new ApiError(400, "All Fields Are Required");

  const findVehicle = await VehicleDetails.findOne(plateNumber);

  if (!findVehicle) throw new ApiError(401, "Vehicle Already Existed");

  const create_Vehicle_Details = await VehicleDetails.create({
    driver: driver._id,
    capacity,
    color,
    model,
    vehicleType,
    plateNumber,
  });

  if (!create_Vehicle_Details)
    throw new ApiError(
      500,
      "Something went wrong while store vehicle details in Database",
    );

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        create_Vehicle_Details,
        "Add Vehicle Details Successfully",
      ),
    );
});

export const getVehicleDetails = AsyncHandler(async (req, res) => {
  const driver = req?.driver;

  if (!driver) throw new ApiError(402, "Unauthorize Request");

  const findUser = await VehicleDetails.findById(driver?._id);

  if (!findUser) throw new ApiError(400, "Vehicle is not register here");

  return res
    .status(200)
    .json(new ApiResponse(200, findUser, "Get Vehicle Details Successfully"));
});

export const updateVehicleDetails = AsyncHandler(async (req, res) => {
  const { vehicleType, model, plateNumber, color, capacity } = req.body;

  const driver = req?.driver;

  if (!driver) throw new ApiError(402, "Unauthorize Request");

  const locationId = req?.params;

  const updateField = {};

  if (vehicleType?.trim() !== "") {
    updateField.vehicleType = vehicleType;
  }
  if (model?.trim() !== "") {
    updateField.model = model;
  }
  if (plateNumber?.trim() !== "") {
    updateField.plateNumber = plateNumber;
  }
  if (color?.trim() !== "") {
    updateField.color = color;
  }
  if (capacity?.trim() !== "") {
    updateField.capacity = capacity;
  }

  const findUser = await VehicleDetails.findByIdAndUpdate(
    {
      _id: locationId,
      driver: driver._id,
    },
    {
      $set: {
        updateField,
      },
    },
    {
      new: true,
    },
  );

  if (!findUser) throw new ApiError(401, "Unable to Store Update Vehicle Data");

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        findUser,
        "Vehicle Details Get Updated Successfully",
      ),
    );
});

export const deleteVehicle = AsyncHandler(async (req, res) => {
  const driver = req?.driver;

  if (!driver) throw new ApiError(402, "Unauthorize Request");

  const locationId = req?.params;

  const findUser = await VehicleDetails.findByIdAndDelete({
    _id: locationId,
    driver: driver._id,
  });

  if(!findUser) throw new ApiError(401,"Unable to Find Driver in Database");


  return res
  .status(200)
  .json(new ApiResponse(200,{},"Delete Vehicle Delete Successfully"));
});

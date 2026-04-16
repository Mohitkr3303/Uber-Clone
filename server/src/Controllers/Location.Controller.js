import { SavedLocation } from "../Models/savedLocation.model.js";
import { ApiError } from "../Utils/ApiError.js";
import { ApiResponse } from "../Utils/ApiResponse.js";
import { AsyncHandler } from "../Utils/asyncHandler.js";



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
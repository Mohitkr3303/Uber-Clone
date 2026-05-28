import { Driver } from "../Models/driver.model.js";
import { ApiError } from "../Utils/ApiError.js";
import { ApiResponse } from "../Utils/ApiResponse.js";
import { AsyncHandler } from "../Utils/asyncHandler.js";

export const toggleAvailability = AsyncHandler(async (req, res) => {

  const { driverStatus } = req.body;

  console.log("driverStatus: ",driverStatus)

  if (!driverStatus) {
    throw new ApiError(400, "Status is empty");
  }

  if (!["Online", "Offline"].includes(driverStatus)) {
    throw new ApiError(400, "Invalid driver status");
  }

  const driver = req?.driver;

  console.log("driver: ",driver)

  if (!driver) {
    throw new ApiError(401, "Unauthorized request");
  }

  const findUser = await Driver.findById(driver._id);

  if (!findUser) {
    throw new ApiError(404, "Driver not found");
  }

  findUser.driverStatus = driverStatus;

  await findUser.save({
    validateBeforeSave: false,
  });

  return res.status(200).json(
    new ApiResponse(
      200,
      findUser,
      "Driver status updated successfully"
    )
  );

});

export const getDriverStatus = AsyncHandler(async (req, res) => {
  const driver = req?.driver;

  if (!driver) throw new ApiError(401, "Unauthorized request");

  const findUser = await Driver.findById(driver._id);

  if (!findUser) throw new ApiError(404, "Driver not found");

  return res
    .status(200)
    .json(new ApiResponse(200, findUser, "Get Driver Status Successfully"));
});

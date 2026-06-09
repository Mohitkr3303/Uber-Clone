import { Payment } from "../Models/payment.model.js";
import { RiderRequest } from "../Models/requestRide.model.js";
import { RideDetails } from "../Models/rideDetails.model.js";
import { ApiError } from "../Utils/ApiError.js";
import { ApiResponse } from "../Utils/ApiResponse.js";
import { AsyncHandler } from "../Utils/asyncHandler.js";
import polyline from "@mapbox/polyline";

export const updatePaymentMethod = AsyncHandler(async (req, res) => {
  const {
    methodType,
    cvv_Number,
    expiryYear,
    expiryMonth,
    last4Digit,
    card_provider,
    upiId,
  } = req.body;

  const { locationId } = req?.params;

  if (!locationId) throw new ApiError(400, "Can't Find Location ID");

  if (!methodType) throw new ApiError(400, "Select Any Payment Method");

  if (methodType === "cash") {
    return res.status(200).json(new ApiResponse(200, {}, "Cash Payment"));
  }

  if (methodType === "wallet") {
    return res.status(200).json(new ApiResponse(200, {}, "wallet Payment"));
  }

  if (
    [
      methodType,
      cvv_Number,
      expiryYear,
      expiryMonth,
      last4Digit,
      card_provider,
      locationId,
    ].some((field) => field === "")
  )
    throw new ApiError(400, "Please Enter Card Details");

  const getUser = req.user?._id;

  if (!getUser) throw new ApiError(400, "User is Unauthorized");

  const now = new Date();
  const expiryDate = new Date(expiryYear, expiryMonth - 1);

  const isActive = expiryDate >= now;

  const updatePaymentMethod = await Payment.findByIdAndUpdate(
    {
      _id: locationId,
      user: getUser,
    },
    {
      $set: {
        expiryYear,
        expiryMonth,
        last4: last4Digit,
        upiId,
        isActive,
        isDefault: true,
        type: methodType,
        provider: card_provider,
      },
    },
    {
      new: true,
    },
  );

  if (!updatePaymentMethod)
    throw new ApiError(502, "Something went wrong while update payment method");

  return res
    .status(200)
    .json(
      new ApiResponse(200, updatePaymentMethod, "Payment Method is Updated"),
    );
});

export const createPaymentMethod = AsyncHandler(async (req, res) => {
  const userId = req.user?._id;

  if (!userId) {
    throw new ApiError(401, "Unauthorized");
  }

  const {
    methodType,
    expiryYear,
    expiryMonth,
    last4Digit,
    card_provider,
    upiId,
  } = req.body;

  if (!methodType) {
    throw new ApiError(400, "Select payment method");
  }

  let paymentData = {
    user: userId,
    type: methodType,
  };

  switch (methodType) {
    case "cash":
      paymentData.provider = "cash";
      break;

    case "wallet":
      paymentData.provider = "wallet";
      break;

    case "upi":
      if (!upiId) {
        throw new ApiError(400, "UPI ID required");
      }

      paymentData.upiId = upiId;
      break;

    case "card":
      if (!expiryYear || !expiryMonth || !last4Digit || !card_provider) {
        throw new ApiError(400, "Enter card details");
      }

      paymentData = {
        ...paymentData,
        provider: card_provider,
        expiryYear,
        expiryMonth,
        last4Digit,
      };

      break;

    default:
      throw new ApiError(400, "Invalid payment method");
  }

  const payment = await Payment.create(paymentData);

  return res
    .status(201)
    .json(new ApiResponse(201, payment, "Payment Method Added Successfully"));
});

export const getPaymentMethods = AsyncHandler(async (req, res) => {
  const getUser = req.user?._id;

  if (!getUser) throw new ApiError(400, "User is Unauthorized");

  const fetchPaymentMethod = await Payment.find({
    user: getUser,
  });

  if (!fetchPaymentMethod) {
    return res.status(200).json(new ApiResponse(200, {}, "Add Payment Method"));
  }

  return res
    .status(200)
    .json(new ApiResponse(200, fetchPaymentMethod, "Add Payment Method"));
});

export const removePaymentMethod = AsyncHandler(async (req, res) => {
  const getUser = req.user?._id;

  if (!getUser) throw new ApiError(400, "User is Unauthorized");

  const { locationId } = req?.params;

  if (!locationId) throw new ApiError(400, "Can't Find Location ID");

  const findPaymentMethod = await Payment.findOneAndDelete({
    _id: locationId,
    user: getUser,
  });

  if (!findPaymentMethod)
    throw new ApiError(400, "Something Went Wrong while Delete Payment Method");

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Payment Method Delete Successfully"));
});

export const endRide = AsyncHandler(async (req, res) => {
  const getUser = req.user?._id;

  if (!getUser) throw new ApiError(400, "User is Unauthorized");

  const { locationId } = req?.params;

  if (!locationId) throw new ApiError(400, "Unable to find Location Id");

  const ride = await RideDetails.findOne({
    _id: locationId,
    user: getUser,
  });

  if (!ride) throw new ApiError(404, "Ride not found");

  if (ride.paymentStatus === "Success")
    throw new ApiError(400, "Ride already paid");

  if (ride.status !== "ended")
    throw new ApiError(400, "Ride not completed yet");

  const findUser = await RiderRequest.findOne({
    _id: ride.route,
    user: getUser,
  });

  if (!findUser)
    throw new ApiError(400, "Unable to find Rider Details document");

  const findDistance = findUser.polyline;
  const coordinates = polyline.decode(findDistance);

  console.log("coordinates: ", coordinates);

  let totalDistance = 0;

  for (let i = 1; i < coordinates.length; i++) {
    const [lat1, lng1] = coordinates[i - 1];
    const [lat2, lng2] = coordinates[i];

    totalDistance += getDistance(lat1, lng1, lat2, lng2);
  }

  console.log("Distance KM:", totalDistance);

  function getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // km

    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;

    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  const distanceFare = totalDistance * 12;

  const fare = {
    baseFare: 50,
    distanceFare,
    timeFare: 0,
    totalFare: 50 + distanceFare + 0,
  };

  ride.fare = fare;

  const farePrice = await ride.save({
    validateBeforeSave: false,
  });

  if (!farePrice)
    throw new ApiError(
      400,
      "Something went wrong while update price in Ride Details collection",
    );

  return res
    .status(200)
    .json(new ApiResponse(200, farePrice, "Fare Price Calculate Successfully"));
});

export const payForRide = AsyncHandler(async (req, res) => {
  const getUser = req.user?._id;

  if (!getUser) throw new ApiError(400, "User is Unauthorized");

  const { locationId } = req?.params;

  if (!locationId) throw new ApiError(400, "Unable to find Location Id");

  const ride = await RideDetails.findOne({
    _id: locationId,
    user: getUser,
  });
  if (!ride) throw new ApiError(404, "Ride not found");

  if (ride.status !== "completed")
    throw new ApiError(400, "Ride not finished yet");

  if (!ride.fare) throw new ApiError(400, "Fare not generated yet");

  if (ride.paymentStatus === "Success")
    throw new ApiError(400, "Ride already paid");

  ride.paymentStatus = "Success";
  ride.status = "completed";

  const rideCompleted = await ride.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new ApiResponse(200, rideCompleted, "Ride Complete Successfully"));
});

export const getTransactionHistory = AsyncHandler(async (req, res) => {
  const getUser = req.user?._id;

  if (!getUser) throw new ApiError(400, "User is Unauthorized");

  const ride = await RideDetails.find({
    user: getUser,
  });

  if (!ride) throw new ApiResponse(200, "No Transaction History Found");

  return res
    .status(200)
    .json(new ApiResponse(200, ride, "Transaction History Found"));
});

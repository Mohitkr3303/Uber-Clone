import { Router } from "express";
import {
  loginDriver,
  logoutDriver,
  refreshAccessToken,
  registerDriver,
} from "../Controllers/DriverAuth.Controller.js";
import { Upload } from "../Middleware/Multer.middleware.js";
import { driverVerifyJWT } from "../Middleware/Auth.Middleware.js";
import { toggleAvailability } from "../Controllers/DriverAvailability.Controller.js";
import {
  addVehicleDetails,
  deleteVehicle,
  getVehicleDetails,
  updateVehicleDetails,
} from "../Controllers/DriverVehicle.Controller.js";
import {
    acceptRide,
  cancelRideByDriver,
  endRide,
  getAvailableRides,
  getDriverRideHistory,
  getEarningsSummary,
  getRideDetails,
  rateDriverByUser,
  rejectRide,
  startRide,
} from "../Controllers/DriverRide.Controller.js";
import {
  changeCurrentPassword,
  deleteDriverAccount,
  getCurrentDriver,
  updateDriverDetails,
} from "../Controllers/DriverProfile.Controller.js";
import {
  getVerificationStatus,
  uploadDriverDocuments,
} from "../Controllers/DriverDocument.Controller.js";

const router = Router();

router.route("/register").post(
  Upload.fields([
    {
      name: "selfie",
      maxCount: 1,
    },
    {
      name: "vehicleInsurance",
      maxCount: 1,
    },
    {
      name: "vehicleRC",
      maxCount: 1,
    },
    {
      name: "drivingLicense",
      maxCount: 1,
    },
    {
      name: "aadharBackImage",
      maxCount: 1,
    },
    {
      name: "aadharFrontImage",
      maxCount: 1,
    },
  ]),
  registerDriver,
);
router.route("/login").post(loginDriver);
router.route("/logout").post(driverVerifyJWT, logoutDriver);
router.route("/refresh-token").get(refreshAccessToken);

// Driver Profile
router.route("/driverProfile").get(driverVerifyJWT, getCurrentDriver);
router.route("/deleteProfile").delete(driverVerifyJWT, deleteDriverAccount);
router.route("/changePassword").patch(driverVerifyJWT, changeCurrentPassword);
router.route("/toggleAvailability").patch(driverVerifyJWT, toggleAvailability);
router.route("/verifyDocument").patch(driverVerifyJWT, getVerificationStatus);
router.route("/uploadDocument").post(
  Upload.fields([
    {
      name: "vehicleInsurance",
      maxCount: 1,
    },
    {
      name: "vehicleRC",
      maxCount: 1,
    },
    {
      name: "drivingLicense",
      maxCount: 1,
    },
  ]),
  driverVerifyJWT,
  uploadDriverDocuments,
);
router
  .route("/UpdateProfile")
  .patch(Upload.single("selfie"), driverVerifyJWT, updateDriverDetails);

// Driver ride Info  
router.route("/acceptRide").post(driverVerifyJWT,acceptRide);
router.route("/startRide").post(driverVerifyJWT,startRide);
router.route("/endRide").post(driverVerifyJWT,endRide);
router.route("/rejectRide").post(driverVerifyJWT,rejectRide);
router.route("/cancelRide").post(driverVerifyJWT,cancelRideByDriver);


// Driver Ride Feature
router.route("/earnings").post(driverVerifyJWT, getEarningsSummary);
router.route("/ride-history").post(driverVerifyJWT, getDriverRideHistory);
router.route("/availableRides").get(driverVerifyJWT, getAvailableRides);
router.route("/rideDetails").post(driverVerifyJWT, getRideDetails);
router.route("/rate-user/:rideId").patch(driverVerifyJWT, rateDriverByUser);

// Vehicle Management
router.route("/vehicle").get(driverVerifyJWT, getVehicleDetails);
router.route("/addVehicle").post(driverVerifyJWT, addVehicleDetails);
router
  .route("/deleteVehicle/:locationId")
  .delete(driverVerifyJWT, deleteVehicle);
router
  .route("/updateVehicle/:locationId")
  .patch(driverVerifyJWT, updateVehicleDetails);

export default router;

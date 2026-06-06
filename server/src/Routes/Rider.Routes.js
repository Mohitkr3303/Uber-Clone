import { Router } from "express";
import { verifyJWT } from "../Middleware/Auth.Middleware.js";
import { Upload } from "../Middleware/Multer.middleware.js";
import { addSavedLocation, deleteSavedLocation, getSavedLocations, updateSavedLocation } from "../Controllers/Location.Controller.js";
import { endRide, getPaymentMethods, payForRide, updatePaymentMethod } from "../Controllers/Payment.Controller.js";
import { loginUser, logOutUser, refreshAccessToken, registerUser } from "../Controllers/Auth.Controller.js";
import { changesCurrentPassword, deleteAccount, getCurrentUser, updateAccountDetails, uploadProfilePicture } from "../Controllers/User.Controller.js";
import { getRideHistory, rate_feedbackDriver, requestRide } from "../Controllers/rider.Controller.js";

const router = Router();

router.route("/register").post(registerUser);
router.route("/login").post(loginUser);

// Secure Routes
router.route("/logout").post(verifyJWT,logOutUser);
router.route("/refresh-token").post(refreshAccessToken);

router.route("/saved-address").post(verifyJWT,addSavedLocation);
router.route("/get-address").get(verifyJWT,getSavedLocations);
router.route("/update-address/:locationId").patch(verifyJWT,updateSavedLocation);
router.route("/delete-address/:locationId").patch(verifyJWT,deleteSavedLocation); 

router.route("/payment-method/:locationId").post(verifyJWT,updatePaymentMethod);
router.route("/requestRider").post(verifyJWT,requestRide);
router.route("/getRideHistory").get(verifyJWT,getRideHistory);
router.route("/payment-methods").get(verifyJWT,getPaymentMethods);
router.route("/endRide/:locationId").post(verifyJWT,endRide);
router.route("/payForRide/:locationId").post(verifyJWT,payForRide);
router.route("/rating/user-rate-driver/:locationId").post(verifyJWT,rate_feedbackDriver);

router.route("/upload-profile-picture").patch(Upload.single("profileImg"),verifyJWT,uploadProfilePicture);
router.route("/delete-account").delete(verifyJWT,deleteAccount);
router.route("/current-user").get(verifyJWT,getCurrentUser);
router.route("/change-password").patch(verifyJWT,changesCurrentPassword);
router.route("/update-account").patch(verifyJWT,updateAccountDetails);

export default router;   
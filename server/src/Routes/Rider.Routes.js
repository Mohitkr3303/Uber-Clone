import { Router } from "express";
import { addSavedLocation, deleteAccount, deleteSavedLocation, getRideHistory, getSavedLocations, loginUser, logOutUser, refreshAccessToken, registerUser, requestRide, updateSavedLocation, uploadProfilePicture } from "../Controllers/rider.Controller.js";
import { verifyJWT } from "../Middleware/Auth.Middleware.js";
import { Upload } from "../Middleware/Multer.middleware.js";

const router = Router();

router.route("/register").post(registerUser);
router.route("/login").post(loginUser);

// Secure Routes
router.route("/logout").post(verifyJWT,logOutUser);
router.route("/refresh-token").post(refreshAccessToken);

router.route("/upload-profile-pic").post(Upload.single("profileImg"),verifyJWT,uploadProfilePicture);
router.route("/delete-account").post(verifyJWT,deleteAccount);
router.route("/saved-address").post(verifyJWT,addSavedLocation);
router.route("/get-address").get(verifyJWT,getSavedLocations);
router.route("/update-address/:locationId").patch(verifyJWT,updateSavedLocation);
router.route("/delete-address/:locationId").patch(verifyJWT,deleteSavedLocation);

router.route("/requestRider/:locationId").post(verifyJWT,requestRide);
router.route("/getRideHistory").get(verifyJWT,getRideHistory);

export default router;   
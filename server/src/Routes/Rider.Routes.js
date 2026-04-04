import { Router } from "express";
import { loginUser, logOutUser, refreshAccessToken, registerUser } from "../Controllers/rider.Controller.js";
import { verifyJWT } from "../Middleware/Auth.Middleware.js";

const router = Router();

router.route("/register").post(registerUser);
router.route("/login").post(loginUser);

// Secure Routes
router.route("/logout").post(verifyJWT,logOutUser);
router.route("/refresh-token").post(refreshAccessToken);

export default router;
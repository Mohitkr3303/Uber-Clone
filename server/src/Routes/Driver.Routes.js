import { Router } from "express";
import { loginDriver, logoutDriver, registerDriver } from "../Controllers/DriverAuth.Controller.js";
import { Upload } from "../Middleware/Multer.middleware.js";
import { driverVerifyJWT } from "../Middleware/Auth.Middleware.js";


const router = Router();

router.route("/register").post(Upload.fields([
    {
        name: "selfie",
        maxCount: 1
    },
    {
        name: "vehicleInsurance",
        maxCount: 1
    },
    {
        name: "vehicleRC",
        maxCount: 1
    },
    {
        name: "drivingLicense",
        maxCount: 1
    },
    {
        name: "aadharBackImage",
        maxCount: 1
    },
    {
        name: "aadharFrontImage",
        maxCount: 1
    }
]),registerDriver);

router.route("/login").post(driverVerifyJWT,loginDriver);
router.route("/logout").post(driverVerifyJWT,logoutDriver);

export default router;   
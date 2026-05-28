import { Router } from "express";
import { loginDriver, logoutDriver, registerDriver } from "../Controllers/DriverAuth.Controller.js";
import { Upload } from "../Middleware/Multer.middleware.js";
import { driverVerifyJWT } from "../Middleware/Auth.Middleware.js";
import { toggleAvailability } from "../Controllers/DriverAvailability.Controller.js";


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

router.route("/login").post(loginDriver);
router.route("/logout").post(driverVerifyJWT,logoutDriver);
router.route("/toggleAvailability").post(driverVerifyJWT,toggleAvailability);

export default router;   
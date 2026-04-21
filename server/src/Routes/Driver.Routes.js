import { Router } from "express";
import { registerDriver } from "../Controllers/DriverAuth.Controller.js";
import { Upload } from "../Middleware/Multer.middleware.js";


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

export default router;   
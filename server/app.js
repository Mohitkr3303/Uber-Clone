import cookieParser from "cookie-parser";
import express from "express";
import cors from "cors";
import { createWorker } from "tesseract.js";

const app = express();

app.use(express.json({limit: "28kb"}));
app.use(express.urlencoded({extended: true,limit: "28kb"}));
app.use(express.static("Public"));
app.use(cookieParser());
// app.use(cors({
//     origin: process.env.CORS_ORIGIN,
//     credentials: true
// }));

app.use(
  cors({
    origin: [
      "http://localhost:5174",
      "http://localhost:5173", // if using another Vite port
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE","PATCH"],
  })
);


const worker = await createWorker("eng");

// Routes import 
import RiderRouter from "./src/Routes/Rider.Routes.js"
import DriverRoute from "./src/Routes/Driver.Routes.js"

// User routes declaration
app.use("/api/v1/Rider",RiderRouter);

// Driver routes declaration
app.use("/api/v1/driver",DriverRoute);

export { app ,worker};

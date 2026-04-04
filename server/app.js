import cookieParser from "cookie-parser";
import express, { urlencoded } from "express";
import cors from "cors";

const app = express();

app.use(express.json({limit: "28kb"}));
app.use(express.urlencoded({extended: true,limit: "28kb"}));
app.use(express.static("Public"));
app.use(cookieParser());
app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true
}));

// Routes import
import RiderRouter from "./src/Routes/Rider.Routes.js"

// routes declaration
app.use("/api/v1/Rider",RiderRouter);

export { app };

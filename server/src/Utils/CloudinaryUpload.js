import cloudinary from "../Config/cloudinary.js";
import fs from "fs";
import { ApiError } from "./ApiError.js";

export const uploadOnCloudinary = async (localFilePath) => {
  if (!localFilePath) return null;

  try {
    console.log("localFilePath:", localFilePath);

    const uploadFile = await cloudinary.uploader.upload(localFilePath, {
      resource_type: "auto",
      folder: "uber-clone/profile-images",
    });

    return uploadFile;

  } catch (error) {
    console.error("Cloudinary Upload Error:", error);

    return null

  } finally {
    if (fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
    }
  }
};
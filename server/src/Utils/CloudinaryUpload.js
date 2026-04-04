import cloudinary from "../Config/cloudinary.js";
import fs from "fs";
export const uploadOnCloudinary = async (localFIlePath) => {
  try {
    if (!localFIlePath) return null;

    const uploadFile = await cloudinary.uploader.upload(localFIlePath, {
      resource_type: "auto",
    });

    console.log("File Upload Successfully: ", uploadFile);
    fs.unlinkSync(localFIlePath);
    return uploadFile;
  } catch (error) {
    fs.unlinkSync(localFIlePath);
    return null;
  }
};

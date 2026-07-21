import axios from "axios";

const API = axios.create({
  baseURL: "https://ride-app-backend-uydz.onrender.com/api/v1/Rider",
  withCredentials: true,
});

// Get Current User
export const getCurrentUserAPI = async () => {
  return API.get("/current-user");
};

// Update Account
export const updateAccountAPI = async (data) => {
  return API.patch("/update-account", data);
};

// Change Password
export const changePasswordAPI = async (data) => {
  return API.patch("/change-password", data);
};

// Upload Profile Image
export const uploadProfileImageAPI = async (
  formData
) => {
  return API.patch(
    "/upload-profile-picture",
    formData,
    {
      headers: {
        "Content-Type":
          "multipart/form-data",
      },
    }
  );
};

// Delete Account
export const deleteAccountAPI = async () => {
  return API.delete("/delete-account");
};

// Register Account
export const registerUser = async(data)=>{
    return API.post("/register",data)
}
import { useState } from "react";
import axios from "axios";

const Register = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    aadharNumber: "",
    password: "",
    vehicleNumber: "",
    selfie: null,
    aadharFrontImage: null,
    aadharBackImage: null,
    drivingLicense: null,
    vehicleRC: null,
    vehicleInsurance: null,
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    const { name, value, files } = e.target;
 
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      const data = new FormData();

      Object.keys(formData).forEach((key) => {
        data.append(key, formData[key]);
      });

      const response = await axios.post(
        "http://localhost:8000/api/v1/driver/register",
        data,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          withCredentials: true,
        }
      );

      console.log(response.data);

      setMessage("Driver Registered Successfully ✅");
    } catch (error) {
      console.log(error);

      setMessage(
        error.response?.data?.message ||
          "Registration Failed ❌"
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black";

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 py-10 px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg bg-white p-6 rounded-xl shadow-md space-y-4"
      >
        <h2 className="text-2xl font-bold text-center">
          Driver Register
        </h2>

        <input
          type="text"
          name="fullName"
          placeholder="Full Name"
          onChange={handleChange}
          className={inputClass}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email"
          onChange={handleChange}
          className={inputClass}
          required
        />

        <input
          type="text"
          name="phoneNumber"
          placeholder="Phone Number"
          onChange={handleChange}
          className={inputClass}
          required
        />

        <input
          type="text"
          name="aadharNumber"
          placeholder="Aadhar Number"
          onChange={handleChange}
          className={inputClass}
          required
        />
        <input
          type="text"
          name="vehicleNumber"
          placeholder="Vehicle Number"
          onChange={handleChange}
          className={inputClass}
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          onChange={handleChange}
          className={inputClass}
          required
        />

        <div>
          <label>Selfie</label>
          <input
            type="file"
            name="selfie"
            onChange={handleChange}
            className="w-full"
            required
          />
        </div>

        <div>
          <label>Aadhar Front</label>
          <input
            type="file"
            name="aadharFrontImage"
            onChange={handleChange}
            className="w-full"
            required
          />
        </div>

        <div>
          <label>Aadhar Back</label>
          <input
            type="file"
            name="aadharBackImage"
            onChange={handleChange}
            className="w-full"
            required
          />
        </div>

        <div>
          <label>Driving License</label>
          <input
            type="file"
            name="drivingLicense"
            onChange={handleChange}
            className="w-full"
            required
          />
        </div>

        <div>
          <label>Vehicle RC</label>
          <input
            type="file"
            name="vehicleRC"
            onChange={handleChange}
            className="w-full"
            required
          />
        </div>

        <div>
          <label>Vehicle Insurance</label>
          <input
            type="file"
            name="vehicleInsurance"
            onChange={handleChange}
            className="w-full"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-black text-white py-3 rounded-md hover:opacity-90"
        >
          {loading
            ? "Registering..."
            : "Register Driver"}
        </button>

        {message && (
          <p className="text-center text-sm">
            {message}
          </p>
        )}
      </form>
    </div>
  );
};

export default Register;
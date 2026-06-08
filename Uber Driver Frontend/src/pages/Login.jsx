import { useState } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { setDriver } from "../redux/Slices/authSlice.js";

const Login = () => {

  const [formData, setFormData] = useState({
    driver_PhoneNumber: "",
    driver_Password: "",
  });
  const dispatch = useDispatch()

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      const response = await axios.post(
        "http://localhost:8000/api/v1/driver/login",
        formData,
        {
          withCredentials: true,
        }
      );

      console.log(response.data);
      if(response.data.statusCode === 200 && response.data.success === true){
              // save in localStorage
              sessionStorage.setItem(
                "driver",
                JSON.stringify(response.data.data))
      
                const Driver = sessionStorage.getItem("driver");
      
                console.log("Driver: ",Driver) 
                dispatch(setDriver(Driver));
      
            }

      setMessage("Login Successful ✅");
    } catch (error) {
      console.log(error);

      setMessage(
        error.response?.data?.message ||
          "Login Failed ❌"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100 px-4">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-sm bg-white p-6 rounded-xl shadow-md space-y-4"
      >
        <h2 className="text-2xl font-bold text-center">
          Driver Login
        </h2>

        <input
          type="text"
          name="driver_PhoneNumber"
          placeholder="Phone Number"
          value={formData.driver_PhoneNumber}
          onChange={handleChange}
          required
          className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black"
        />

        <input
          type="password"
          name="driver_Password"
          placeholder="Password"
          value={formData.driver_Password}
          onChange={handleChange}
          required
          className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-black text-white py-3 rounded-md hover:opacity-90"
        >
          {loading ? "Logging in..." : "Login"}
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

export default Login;
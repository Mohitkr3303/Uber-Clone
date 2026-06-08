import { useState } from "react";
import axios from "axios";
import { setCustomer } from "../redux/Slices/authSlice";
import { useDispatch } from "react-redux";

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    phoneNumber: "",
    password: "",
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
        "http://localhost:8000/api/v1/Rider/login",
        formData,
        {
          withCredentials: true,
        }
      );

      console.log(response.data);
      if(response.data.statusCode === 200 && response.data.success === true){
        // save in localStorage
        sessionStorage.setItem(
          "customer",
          JSON.stringify(response.data.data.user))

          const Customer = sessionStorage.getItem("customer");

          console.log("Customer: ",Customer)
          dispatch(setCustomer(Customer));

      }
      

      setMessage("Login Successful ✅");

      setFormData({
        email: "",
        phoneNumber: "",
        password: "",
      });

      // navigate("/home");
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
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-sm bg-white border border-gray-200 rounded-xl shadow-md p-6 flex flex-col gap-4"
      >
        <h2 className="text-2xl font-semibold text-center">
          Login User
        </h2>

        <input
          type="email"
          name="email"
          placeholder="Email (optional)"
          value={formData.email}
          onChange={handleChange}
          className="w-full px-4 py-3 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-black"
        />

        <input
          type="text"
          name="phoneNumber"
          placeholder="Phone Number (optional)"
          value={formData.phoneNumber}
          onChange={handleChange}
          className="w-full px-4 py-3 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-black"
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          required
          className="w-full px-4 py-3 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-black"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-black text-white py-3 rounded-md hover:opacity-90 transition disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        {message && (
          <p className="text-center text-sm text-gray-700">
            {message}
          </p>
        )}
      </form>
    </div>
  );
};

export default Login;
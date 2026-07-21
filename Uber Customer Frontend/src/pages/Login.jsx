import { useState } from "react";
import axios from "axios";
import { setCustomer } from "../redux/Slices/authSlice";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import {
  Car,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

const Login = () => {
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    email: "",
    phoneNumber: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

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
      setSuccess(false);

      const response = await axios.post(
        "https://ride-app-backend-uydz.onrender.com/api/v1/Rider/login",
        formData,
        {
          withCredentials: true,
        }
      );

      if (
        response.data.statusCode === 200 &&
        response.data.success === true
      ) {
        dispatch(setCustomer(response.data.data.user));

        sessionStorage.setItem(
          "customer",
          JSON.stringify(response.data.data.user)
        );

        setSuccess(true);
        setMessage("Login Successful ✅");

        setTimeout(() => {
          window.location.href = "/";
        }, 1000);
      }
    } catch (error) {
      console.log(error);

      setSuccess(false);
      setMessage(
        error.response?.data?.message || "Login Failed ❌"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center px-4 py-10">

      {/* Background Blur */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-20 w-80 h-80 bg-blue-500 rounded-full blur-3xl opacity-20"></div>

        <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-500 rounded-full blur-3xl opacity-20"></div>
      </div>

      <div className="relative w-full max-w-md">

        {/* Logo */}

        <div className="flex justify-center mb-6">
          <div className="bg-white rounded-3xl p-4 shadow-2xl">
            <Car size={40} className="text-blue-600" />
          </div>
        </div>

        {/* Card */}

        <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/40 p-8">

          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">
              Welcome Back
            </h1>

            <p className="text-gray-500 mt-2">
              Login to continue your journey
            </p>
          </div>

          {message && (
            <div
              className={`mb-6 flex items-center gap-3 rounded-xl p-4 ${
                success
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {success ? (
                <CheckCircle size={20} />
              ) : (
                <AlertCircle size={20} />
              )}

              <span className="text-sm font-medium">
                {message}
              </span>
            </div>
          )}

          <form
            onSubmit={handleLogin}
            className="space-y-5"
          >

            {/* Email */}

            <div className="relative">
              <Mail
                size={20}
                className="absolute left-4 top-4 text-gray-400"
              />

              <input
                type="email"
                name="email"
                placeholder="Email (optional)"
                value={formData.email}
                onChange={handleChange}
                className="w-full h-12 rounded-xl border border-gray-300 pl-12 pr-4 outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition"
              />
            </div>

            {/* Phone */}

            <div className="relative">
              <Phone
                size={20}
                className="absolute left-4 top-4 text-gray-400"
              />

              <input
                type="text"
                name="phoneNumber"
                placeholder="Phone Number (optional)"
                value={formData.phoneNumber}
                onChange={handleChange}
                className="w-full h-12 rounded-xl border border-gray-300 pl-12 pr-4 outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition"
              />
            </div>

            {/* Password */}

            <div className="relative">
              <Lock
                size={20}
                className="absolute left-4 top-4 text-gray-400"
              />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                required
                value={formData.password}
                onChange={handleChange}
                className="w-full h-12 rounded-xl border border-gray-300 pl-12 pr-12 outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition"
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
                className="absolute right-4 top-3.5 text-gray-500"
              >
                {showPassword ? (
                  <EyeOff size={20} />
                ) : (
                  <Eye size={20} />
                )}
              </button>
            </div>

                        {/* Login Button */}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Logging in...
                </>
              ) : (
                "Login"
              )}
            </button>

            {/* Divider */}

            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>

              <div className="relative flex justify-center">
                <span className="bg-white px-4 text-sm text-gray-500">
                  OR
                </span>
              </div>
            </div>

            {/* Register */}

            <p className="text-center text-gray-600">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-semibold text-blue-600 hover:text-blue-700 transition"
              >
                Create Account
              </Link>
            </p>

          </form>
        </div>

        {/* Footer */}

        <p className="text-center text-white/80 text-sm mt-6">
          © {new Date().getFullYear()} Ride App. All Rights Reserved.
        </p>

      </div>
    </div>
  );
};

export default Login;
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import { 
  FaHome, 
  FaUser, 
  FaHistory, 
  FaCreditCard, 
  FaCog,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaMotorcycle,
  FaMapMarkedAlt,
  FaUserCircle
} from "react-icons/fa";
import { MdDashboard, MdLocationOn, MdPayment } from "react-icons/md";

function NavBar() {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState("");
  const navigate = useNavigate();

  // Check if user is logged in
  useEffect(() => {
    const customer = JSON.parse(sessionStorage.getItem("customer"));
    if (customer) {
      setIsLoggedIn(true);
      setUserName(customer.fullName || "User");
    } else {
      setIsLoggedIn(false);
      setUserName("");
    }
  }, []);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isActive = (path) => location.pathname === path;

  async function logout() {
    try {
      const response = await axios.post(
        "https://ride-app-backend-uydz.onrender.com/api/v1/Rider/logout",
        {},
        {
          withCredentials: true,
        }
      );

      if (
        response.data ||
        response.data.statusCode === 200 ||
        response.data.success === true
      ) {
        sessionStorage.removeItem("customer");
        sessionStorage.removeItem("customerToken");
        navigate("/login");
        window.location.reload();
      }

      console.log("response.data.data: ", response.data);
    } catch (error) {
      console.log("Logout Error: ", error);
    }
  }

  // Navigation items
  const navItems = [
    { path: "/", label: "Home", icon: <FaHome className="w-4 h-4" /> },
    { path: "/profile-settings", label: "Profile", icon: <FaUser className="w-4 h-4" /> },
    { path: "/savedLocations", label: "Saved Locations", icon: <MdLocationOn className="w-4 h-4" /> },
    { path: "/paymentMethods", label: "Payments", icon: <MdPayment className="w-4 h-4" /> },
    { path: "/rideManagement", label: "Ride History", icon: <FaHistory className="w-4 h-4" /> },
  ];

  return (
    <>
      <nav
        className={`fixed top-0 w-full z-50 transition-all duration-500 ${
          scrolled
            ? "bg-white/95 backdrop-blur-xl shadow-xl shadow-black/5"
            : "bg-white/80 backdrop-blur-md shadow-sm"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity duration-300"></div>
                <div className="relative w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:scale-110 transition-transform duration-300">
                  <FaMotorcycle className="w-5 h-5 text-white" />
                </div>
              </div>
              <div>
                <span className="text-xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                  RideApp
                </span>
                <span className="text-xs text-blue-500 font-medium ml-1 hidden sm:inline-block">
                  • Customer
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-1">
              {isLoggedIn ? (
                <>
                  {navItems.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`px-4 py-2.5 rounded-xl transition-all duration-300 font-medium flex items-center gap-2 ${
                        isActive(item.path)
                          ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30 scale-[1.02]"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                      }`}
                    >
                      {item.icon}
                      {item.label}
                    </Link>
                  ))}
                  
                  {/* User Profile & Logout */}
                  <div className="ml-4 flex items-center gap-3 border-l border-slate-200 pl-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm shadow-lg shadow-blue-500/30">
                        {userName.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-sm font-medium text-slate-700 hidden xl:block">
                        {userName}
                      </span>
                    </div>
                    <button
                      onClick={logout}
                      className="px-4 py-2 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-xl hover:from-red-600 hover:to-rose-700 transition-all duration-300 shadow-lg shadow-red-500/30 font-medium flex items-center gap-2 hover:scale-105 transform"
                    >
                      <FaSignOutAlt className="w-4 h-4" />
                      <span className="hidden sm:inline">Logout</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-3">
                  <Link
                    to="/login"
                    className="px-5 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 shadow-lg shadow-blue-500/30 font-medium flex items-center gap-2 hover:scale-105 transform"
                  >
                    <FaUserCircle className="w-4 h-4" />
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="px-5 py-2.5 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-all duration-300 font-medium flex items-center gap-2"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>

            {/* Tablet Navigation - Condensed */}
            <div className="hidden md:flex lg:hidden items-center gap-2">
              {isLoggedIn ? (
                <>
                  <Link
                    to="/"
                    className={`p-2.5 rounded-xl transition-all duration-300 ${
                      isActive("/")
                        ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    <FaHome className="w-5 h-5" />
                  </Link>
                  <Link
                    to="/rideManagement"
                    className={`p-2.5 rounded-xl transition-all duration-300 ${
                      isActive("/rideManagement")
                        ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    <FaHistory className="w-5 h-5" />
                  </Link>
                  <button
                    onClick={logout}
                    className="p-2.5 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-xl hover:from-red-600 hover:to-rose-700 transition-all duration-300 shadow-lg shadow-red-500/30"
                  >
                    <FaSignOutAlt className="w-5 h-5" />
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 shadow-lg shadow-blue-500/30 font-medium"
                  >
                    Login
                  </Link>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all duration-300 focus:outline-none"
            >
              {isMenuOpen ? (
                <FaTimes className="w-6 h-6" />
              ) : (
                <FaBars className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div
          className={`md:hidden transition-all duration-400 overflow-hidden ${
            isMenuOpen ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="px-4 pt-2 pb-6 bg-white/95 backdrop-blur-xl border-t border-slate-100">
            {isLoggedIn ? (
              <>
                {/* User Profile Section */}
                <div className="flex items-center gap-3 px-4 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl mb-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-blue-500/30">
                    {userName.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-slate-800">{userName}</p>
                    <p className="text-xs text-slate-500">Customer</p>
                  </div>
                </div>

                {/* Navigation Links */}
                <div className="space-y-1">
                  {navItems.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsMenuOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium ${
                        isActive(item.path)
                          ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                      }`}
                    >
                      {item.icon}
                      {item.label}
                    </Link>
                  ))}
                  
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium text-red-600 hover:text-white hover:bg-gradient-to-r hover:from-red-500 hover:to-rose-600 hover:shadow-lg hover:shadow-red-500/30"
                  >
                    <FaSignOutAlt className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-2 p-4">
                <Link
                  to="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 shadow-lg shadow-blue-500/30 font-medium"
                >
                  <FaUserCircle className="w-4 h-4" />
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-all duration-300 font-medium"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Spacer */}
      <div className="h-16 md:h-20" />
    </>
  );
}

export default NavBar;
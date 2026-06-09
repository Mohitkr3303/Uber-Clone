import { Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";

function NavBar() {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Check if user is logged in (you can replace this with your actual auth logic)
  useEffect(() => {
    const user = localStorage.getItem("customer");
    setIsLoggedIn(!!user);
  }, [location]);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolled 
          ? "bg-slate-900/95 backdrop-blur-md shadow-lg" 
          : "bg-linear-to-r from-slate-900 to-slate-800"
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo */}
            <Link
              to="/"
              className="flex items-center space-x-2 group"
            >
              <div className="w-8 h-8 bg-linear-to-r from-blue-500 to-blue-400 rounded-lg flex items-center justify-center shadow-lg transform transition-transform group-hover:scale-105">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <span className="text-xl font-bold bg-linear-to-r from-blue-400 to-blue-300 bg-clip-text text-transparent">
                RideApp
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-1">
              <Link
                to="/"
                className={`px-4 py-2 rounded-lg transition-all duration-300 font-medium ${
                  isActive("/")
                    ? "bg-blue-600 text-white shadow-md"
                    : "text-gray-300 hover:text-white hover:bg-slate-800"
                }`}
              >
                Home
              </Link>

              <Link
                  to="/profile-settings"
                className={`px-4 py-2 rounded-lg transition-all duration-300 font-medium ${
                  isActive("/profile-settings")
                    ? "bg-blue-600 text-white shadow-md"
                    : "text-gray-300 hover:text-white hover:bg-slate-800"
                }`}
                >
                  Profile Settings
                </Link>
              <Link
                  to="/savedLocations"
                className={`px-4 py-2 rounded-lg transition-all duration-300 font-medium ${
                  isActive("/savedLocations")
                    ? "bg-blue-600 text-white shadow-md"
                    : "text-gray-300 hover:text-white hover:bg-slate-800"
                }`}
                >
                 Saved Location
                </Link>
              <Link
                  to="/paymentMethods"
                className={`px-4 py-2 rounded-lg transition-all duration-300 font-medium ${
                  isActive("/paymentMethods")
                    ? "bg-blue-600 text-white shadow-md"
                    : "text-gray-300 hover:text-white hover:bg-slate-800"
                }`}
                >
                 Payment Methods
                </Link>
              <Link
                  to="/rideManagement"
                className={`px-4 py-2 rounded-lg transition-all duration-300 font-medium ${
                  isActive("/rideManagement")
                    ? "bg-blue-600 text-white shadow-md"
                    : "text-gray-300 hover:text-white hover:bg-slate-800"
                }`}
                >
                 Ride Management
                </Link>

              {!isLoggedIn ? (
                <>
                  <Link
                    to="/login"
                    className={`px-4 py-2 rounded-lg transition-all duration-300 font-medium ${
                      isActive("/login")
                        ? "bg-blue-600 text-white shadow-md"
                        : "text-gray-300 hover:text-white hover:bg-slate-800"
                    }`}
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    className="ml-2 px-5 py-2 bg-linear-to-r from-blue-600 to-blue-500 text-white rounded-lg hover:from-blue-700 hover:to-blue-600 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105 font-medium"
                  >
                    Get Started
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/profile-settings"
                    className={`px-4 py-2 rounded-lg transition-all duration-300 font-medium ${
                      isActive("/profile-settings")
                        ? "bg-blue-600 text-white shadow-md"
                        : "text-gray-300 hover:text-white hover:bg-slate-800"
                    }`}
                  >
                    Profile
                  </Link>

                  <button
                    onClick={() => {
                      localStorage.removeItem("customer");
                      setIsLoggedIn(false);
                      window.location.href = "/";
                    }}
                    className="ml-2 px-5 py-2 bg-gradient-to-r from-red-600 to-red-500 text-white rounded-lg hover:from-red-700 hover:to-red-600 transition-all duration-300 shadow-md hover:shadow-lg font-medium"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 rounded-lg text-gray-400 hover:text-white hover:bg-slate-800 transition-all duration-300 focus:outline-none"
            >
              <div className="w-6 h-6 flex flex-col justify-around">
                <span className={`block w-full h-0.5 bg-current transition-all duration-300 ${
                  isMenuOpen ? "transform rotate-45 translate-y-2" : ""
                }`} />
                <span className={`block w-full h-0.5 bg-current transition-all duration-300 ${
                  isMenuOpen ? "opacity-0" : ""
                }`} />
                <span className={`block w-full h-0.5 bg-current transition-all duration-300 ${
                  isMenuOpen ? "transform -rotate-45 -translate-y-2" : ""
                }`} />
              </div>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className={`md:hidden transition-all duration-300 overflow-hidden ${
          isMenuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        }`}>
          <div className="px-4 pt-2 pb-4 space-y-1 bg-slate-800/95 backdrop-blur-md">
            <Link
              to="/"
              onClick={() => setIsMenuOpen(false)}
              className={`block px-4 py-3 rounded-lg transition-all duration-300 font-medium ${
                isActive("/")
                  ? "bg-blue-600 text-white"
                  : "text-gray-300 hover:text-white hover:bg-slate-700"
              }`}
            >
              Home
            </Link>

            {!isLoggedIn ? (
              <>
                <Link
                  to="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className={`block px-4 py-3 rounded-lg transition-all duration-300 font-medium ${
                    isActive("/login")
                      ? "bg-blue-600 text-white"
                      : "text-gray-300 hover:text-white hover:bg-slate-700"
                  }`}
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  onClick={() => setIsMenuOpen(false)}
                  className="block px-4 py-3 rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 text-white hover:from-blue-700 hover:to-blue-600 transition-all duration-300 font-medium text-center"
                >
                  Get Started
                </Link>
                
              </>
            ) : (
              <>

                <button
                  onClick={() => {
                    localStorage.removeItem("customer");
                    setIsLoggedIn(false);
                    setIsMenuOpen(false);
                    window.location.href = "/";
                  }}
                  className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600 transition-all duration-300 font-medium"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Spacer to prevent content from hiding under fixed navbar */}
      <div className="h-16" />
    </>
  );
}

export default NavBar;
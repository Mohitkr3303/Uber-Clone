import React, { useState } from 'react';
import { 
  HomeIcon, 
  CarIcon, 
  UserIcon, 
  SettingsIcon, 
  LogOutIcon,
  MenuIcon,
  XIcon,
  BellIcon,
  MapPinIcon,
  HistoryIcon,
  WalletIcon
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

function NavBar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  
  // Get user data from session storage
  const userData = JSON.parse(sessionStorage.getItem('driver') || '{}');
  const isLoggedIn = userData._id;

  const navLinks = [
    { to: '/', icon: HomeIcon, label: 'Dashboard' },
    { to: '/myRide', icon: HistoryIcon, label: 'My Rides' },
    { to: '/earnings', icon: WalletIcon, label: 'Earnings' },
    { to: '/driverProfile', icon: UserIcon, label: 'Profile' },
    { to: '/settings', icon: SettingsIcon, label: 'Settings' },
    { to: '/VehicleManagement ', icon: SettingsIcon, label: 'Vehicle Management ' },
  ];

  const handleLogout = () => {
    sessionStorage.removeItem('driver');
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand */}
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-2 rounded-xl">
              <CarIcon className="w-6 h-6 text-white" />
            </div>
            <Link to="/" className="text-xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
              RideShare
            </Link>
            <span className="hidden md:inline text-xs font-medium bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
              Driver
            </span>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-1">
            {isLoggedIn ? (
              <>
                {navLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all duration-200 text-sm font-medium"
                  >
                    <link.icon className="w-4 h-4" />
                    {link.label}
                  </Link>
                ))}
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all duration-200 text-sm font-medium"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-xl hover:shadow-lg hover:shadow-blue-500/30 transition-all duration-200 text-sm font-medium"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Right Side - Notifications & Profile */}
          <div className="hidden md:flex items-center gap-3">
            {isLoggedIn && (
              <>
                <button className="relative p-2 rounded-xl hover:bg-slate-100 transition-all duration-200">
                  <BellIcon className="w-5 h-5 text-slate-600" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                </button>
                
                <div className="h-6 w-px bg-slate-200"></div>
                
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white font-medium text-sm">
                    {userData.name ? userData.name.charAt(0).toUpperCase() : 'D'}
                  </div>
                  <div className="text-sm">
                    <p className="font-medium text-slate-800">
                      {userData.name || 'Driver'}
                    </p>
                    <p className="text-xs text-slate-500">Online</p>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="p-2 rounded-xl hover:bg-red-50 text-slate-600 hover:text-red-600 transition-all duration-200"
                >
                  <LogOutIcon className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-xl hover:bg-slate-100 transition-all duration-200"
          >
            {isMobileMenuOpen ? (
              <XIcon className="w-6 h-6 text-slate-600" />
            ) : (
              <MenuIcon className="w-6 h-6 text-slate-600" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-slate-200 py-2 animate-slideDown">
          <div className="max-w-7xl mx-auto px-4 space-y-1">
            {isLoggedIn ? (
              <>
                {/* Mobile User Info */}
                <div className="flex items-center gap-3 px-3 py-3 border-b border-slate-100 mb-2">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white font-medium">
                    {userData.name ? userData.name.charAt(0).toUpperCase() : 'D'}
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">
                      {userData.name || 'Driver'}
                    </p>
                    <p className="text-xs text-slate-500">Online</p>
                  </div>
                </div>

                {navLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-slate-100 transition-all duration-200 text-slate-600 hover:text-slate-900"
                  >
                    <link.icon className="w-5 h-5" />
                    <span className="font-medium">{link.label}</span>
                  </Link>
                ))}

                <button
                  onClick={() => {
                    handleLogout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-red-50 text-slate-600 hover:text-red-600 transition-all duration-200 w-full"
                >
                  <LogOutIcon className="w-5 h-5" />
                  <span className="font-medium">Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-3 rounded-xl hover:bg-slate-100 transition-all duration-200 text-slate-600 hover:text-slate-900 font-medium"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-3 bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-xl text-center font-medium"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default NavBar;
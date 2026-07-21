import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  CarIcon, 
  PlusIcon, 
  EditIcon, 
  TrashIcon, 
  XIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  TruckIcon,
  BusIcon,
  BikeIcon,
  SettingsIcon
} from "lucide-react";

const VehicleManagement = () => {
  const [vehicles, setVehicles] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [formData, setFormData] = useState({
    vehicleType: "",
    model: "",
    plateNumber: "",
    color: "",
    capacity: "",
  });


  const vehicleTypes = [
    { value: "Car", label: "Car", icon: CarIcon },
    { value: "Rickshaw", label: "Rickshaw", icon: BusIcon },
    { value: "Bike", label: "Bike", icon: BikeIcon },
    { value: "Auto", label: "Auto Rickshaw", icon: BikeIcon },
  ];

  // Get driver data from session storage
  const driverData = JSON.parse(sessionStorage.getItem("driver") || "{}");
  const driverId = driverData._id;

  // Fetch vehicle details on mount
  useEffect(() => {
    if (driverId) {
      fetchVehicleDetails();
    }
  }, [driverId]);

  const fetchVehicleDetails = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        "https://ride-app-backend-uydz.onrender.com/api/v1/driver/vehicle",
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${driverData.token}`,
          },
        }
      );

      if (response.data.statusCode === 200) {
        setVehicles(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching vehicle:", error);
      if (error.response?.status === 400) {
        setVehicles(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    
    // Validate form
    if (Object.values(formData).some(field => field.trim() === "")) {
      setMessage("All fields are required");
      setMessageType("error");
      return;
    }

    try {
      setLoading(true);
      setMessage("");
      
      const response = await axios.post(
        "https://ride-app-backend-uydz.onrender.com/api/v1/driver/addVehicle",
        formData,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${driverData.token}`,
          },
        }
      );

      if (response.data.statusCode === 200) {
        setMessage("Vehicle added successfully!");
        setMessageType("success");
        setFormData({
          vehicleType: "",
          model: "",
          plateNumber: "",
          color: "",
          capacity: "",
        });
        setIsModalOpen(false);
        fetchVehicleDetails();
        
        setTimeout(() => {
          setMessage("");
          setMessageType("");
        }, 3000);
      }
    } catch (error) {
      console.error("Error adding vehicle:", error);
      setMessage(error.response?.data?.message || "Failed to add vehicle");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateVehicle = async (e) => {
    e.preventDefault();
    
    // Validate form
    if (Object.values(formData).some(field => field === "")) {
      setMessage("All fields are required");
      setMessageType("error");
      return;
    }

    try {
      setLoading(true);
      setMessage("");
      
      const response = await axios.patch(
        `https://ride-app-backend-uydz.onrender.com/api/v1/driver/updateVehicle/${editingVehicle._id}`,
        formData,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${driverData.token}`,
          },
        }
      );

      if (response.data.statusCode === 200) {
        setMessage("Vehicle updated successfully!");
        setMessageType("success");
        setFormData({
          vehicleType: "",
          model: "",
          plateNumber: "",
          color: "",
          capacity: "",
        });
        setIsModalOpen(false);
        setEditingVehicle(null);
        fetchVehicleDetails();
        
        setTimeout(() => {
          setMessage("");
          setMessageType("");
        }, 3000);
      }
    } catch (error) {
      console.error("Error updating vehicle:", error);
      setMessage(error.response?.data?.message || "Failed to update vehicle");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteVehicle = async (vehicleId) => {
    if (!window.confirm("Are you sure you want to delete this vehicle?")) return;

    try {
      setLoading(true);
      
      const response = await axios.delete(
        `https://ride-app-backend-uydz.onrender.com/api/v1/driver/deleteVehicle/${vehicleId}`,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${driverData.token}`,
          },
        }
      );

      if (response.data.statusCode === 200) {
        setMessage("Vehicle deleted successfully!");
        setMessageType("success");
        fetchVehicleDetails();
        
        setTimeout(() => {
          setMessage("");
          setMessageType("");
        }, 3000);
      }
    } catch (error) {
      console.error("Error deleting vehicle:", error);
      setMessage(error.response?.data?.message || "Failed to delete vehicle");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (vehicle) => {
    setEditingVehicle(vehicle);
    setFormData({
      vehicleType: vehicle.vehicleType || "",
      model: vehicle.model || "",
      plateNumber: vehicle.plateNumber || "",
      color: vehicle.color || "",
      capacity: vehicle.capacity || "",
    });
    setIsModalOpen(true);
  };

  const openAddModal = () => {
    setEditingVehicle(null);
    setFormData({
      vehicleType: "",
      model: "",
      plateNumber: "",
      color: "",
      capacity: "",
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingVehicle(null);
    setFormData({
      vehicleType: "",
      model: "",
      plateNumber: "",
      color: "",
      capacity: "",
    });
    setMessage("");
    setMessageType("");
  };

  // Get vehicle type icon
  const getVehicleIcon = (type) => {
    const found = vehicleTypes.find(v => v.value === type);
    if (found) return found.icon;
    return CarIcon;
  };

  // Get color display
  const getColorDisplay = (color) => {
    const colorMap = {
      red: "bg-red-500",
      blue: "bg-blue-500",
      green: "bg-green-500",
      black: "bg-black",
      white: "bg-white",
      silver: "bg-gray-300",
      gray: "bg-gray-500",
      yellow: "bg-yellow-400",
    };
    return colorMap[color?.toLowerCase()] || "bg-gray-300";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-3 rounded-2xl shadow-lg shadow-blue-500/30">
              <CarIcon className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                Vehicle Management
              </h1>
              <p className="text-slate-500 text-sm">
                Manage your registered vehicles
              </p>
            </div>
          </div>
          <button
            onClick={openAddModal}
            className="bg-gradient-to-br from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-2xl font-medium shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 transition-all duration-200 flex items-center gap-2"
          >
            <PlusIcon className="w-5 h-5" />
            Add Vehicle
          </button>
        </div>

        {/* Message Display */}
        {message && (
          <div className={`mb-6 flex items-center gap-2 p-4 rounded-2xl ${
            messageType === "success" 
              ? "bg-green-50 text-green-700 border border-green-200" 
              : "bg-red-50 text-red-700 border border-red-200"
          }`}>
            {messageType === "success" ? (
              <CheckCircleIcon className="w-5 h-5 flex-shrink-0" />
            ) : (
              <AlertCircleIcon className="w-5 h-5 flex-shrink-0" />
            )}
            <p>{message}</p>
          </div>
        )}

        {/* Vehicle Display */}
        {loading && !vehicles ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
          </div>
        ) : vehicles ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Vehicle Card */}
            <div className="bg-white rounded-3xl shadow-xl shadow-blue-500/10 border border-white/50 overflow-hidden hover:shadow-2xl hover:shadow-blue-500/20 transition-all duration-300">
              <div className="bg-gradient-to-br from-blue-600 to-indigo-700 px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm">
                      {React.createElement(getVehicleIcon(vehicles.vehicleType), {
                        className: "w-6 h-6 text-white",
                      })}
                    </div>
                    <div>
                      <h3 className="text-white font-bold text-lg capitalize">
                        {vehicles.vehicleType}
                      </h3>
                      <p className="text-white/70 text-xs">{vehicles.model}</p>
                    </div>
                  </div>
                  <div className={`w-3 h-3 rounded-full ${getColorDisplay(vehicles.color)} border-2 border-white/30`}></div>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-50 rounded-xl p-3">
                    <p className="text-xs text-slate-500">Plate Number</p>
                    <p className="font-medium text-slate-800 text-sm uppercase">
                      {vehicles.plateNumber}
                    </p>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-3">
                    <p className="text-xs text-slate-500">Capacity</p>
                    <p className="font-medium text-slate-800 text-sm">
                      {vehicles.capacity} seats
                    </p>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => openEditModal(vehicles)}
                    className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-700 py-2.5 rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2"
                  >
                    <EditIcon className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteVehicle(vehicles._id)}
                    className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 py-2.5 rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2"
                  >
                    <TrashIcon className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl shadow-xl shadow-blue-500/10 p-12 text-center border border-white/50">
            <div className="bg-slate-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4">
              <CarIcon className="w-10 h-10 text-slate-300" />
            </div>
            <h3 className="text-xl font-semibold text-slate-700 mb-2">
              No Vehicle Registered
            </h3>
            <p className="text-slate-500 mb-6">
              Add your vehicle details to start accepting rides
            </p>
            <button
              onClick={openAddModal}
              className="bg-gradient-to-br from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl font-medium shadow-lg shadow-blue-500/30 hover:shadow-xl transition-all duration-200"
            >
              Add Vehicle Now
            </button>
          </div>
        )}

        {/* Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
            <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-gradient-to-br from-blue-600 to-indigo-700 px-6 py-4 rounded-t-3xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-white/20 p-2 rounded-xl">
                    <CarIcon className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-white font-bold text-xl">
                    {editingVehicle ? "Edit Vehicle" : "Add New Vehicle"}
                  </h2>
                </div>
                <button
                  onClick={closeModal}
                  className="text-white/70 hover:text-white transition-colors"
                >
                  <XIcon className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={editingVehicle ? handleUpdateVehicle : handleAddVehicle} className="p-6 space-y-5">
                {/* Vehicle Type */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Vehicle Type
                  </label>
                  <select
                    name="vehicleType"
                    value={formData.vehicleType}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  >
                    <option value="">Select vehicle type</option>
                    {vehicleTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Model */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Model
                  </label>
                  <input
                    type="text"
                    name="model"
                    value={formData.model}
                    onChange={handleInputChange}
                    placeholder="e.g., Toyota Camry"
                    required
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>

                {/* Plate Number */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Plate Number
                  </label>
                  <input
                    type="text"
                    name="plateNumber"
                    value={formData.plateNumber}
                    onChange={handleInputChange}
                    placeholder="e.g., ABC-1234"
                    required
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all uppercase"
                  />
                </div>

                {/* Color */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Color
                  </label>
                  <select
                    name="color"
                    value={formData.color}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  >
                    <option value="">Select color</option>
                    <option value="red">Red</option>
                    <option value="blue">Blue</option>
                    <option value="green">Green</option>
                    <option value="black">Black</option>
                    <option value="white">White</option>
                    <option value="silver">Silver</option>
                    <option value="gray">Gray</option>
                    <option value="yellow">Yellow</option>
                  </select>
                </div>

                {/* Capacity */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Capacity (Seats)
                  </label>
                  <input
                    type="number"
                    name="capacity"
                    value={formData.capacity}
                    onChange={handleInputChange}
                    placeholder="e.g., 4"
                    min="1"
                    max="10"
                    required
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>

                {/* Error Message in Modal */}
                {message && messageType === "error" && (
                  <div className="bg-red-50 text-red-700 p-3 rounded-xl border border-red-200 flex items-center gap-2">
                    <AlertCircleIcon className="w-5 h-5 flex-shrink-0" />
                    <p className="text-sm">{message}</p>
                  </div>
                )}

                {/* Buttons */}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl font-medium transition-all duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-gradient-to-br from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-3 rounded-xl font-medium shadow-lg shadow-blue-500/30 hover:shadow-xl transition-all duration-200 disabled:opacity-70 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                        {editingVehicle ? "Updating..." : "Adding..."}
                      </>
                    ) : (
                      editingVehicle ? "Update Vehicle" : "Add Vehicle"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* CSS for animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
      `}</style>
    </div>
  );
};

export default VehicleManagement;
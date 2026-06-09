import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import {
  getSavedLocationsAPI,
  addSavedLocationAPI,
  updateSavedLocationAPI,
  deleteSavedLocationAPI,
} from "../service/locationApi.js";
import { MdLocationOn, MdEdit, MdDelete, MdAdd, MdClose } from "react-icons/md";
import { FaHome, FaBriefcase, FaStar, FaSave } from "react-icons/fa";
import { GiOfficeChair } from "react-icons/gi";

// Import SweetAlert2 CSS
import 'sweetalert2/dist/sweetalert2.min.css';

const SavedLocations = () => {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingLocation, setEditingLocation] = useState(null);
  const [formData, setFormData] = useState({
    label: "",
    address: "",
    lat: "",
    lng: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Label options with icons
  const labelOptions = [
    { value: "Home", icon: <FaHome />, color: "bg-blue-100 text-blue-600" },
    { value: "Work", icon: <GiOfficeChair />, color: "bg-purple-100 text-purple-600" },
    { value: "Office", icon: <FaBriefcase />, color: "bg-indigo-100 text-indigo-600" },
    { value: "Favorite", icon: <FaStar />, color: "bg-yellow-100 text-yellow-600" },
    { value: "Other", icon: <MdLocationOn />, color: "bg-gray-100 text-gray-600" },
  ];

  // SweetAlert toast notification
  const showToast = (icon, title, timer = 3000) => {
    Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: timer,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      }
    }).fire({
      icon: icon,
      title: title,
    });
  };

  // Fetch saved locations
  const fetchLocations = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getSavedLocationsAPI();
      
      let locationsData = [];
      
      if (response?.data?.data) {
        locationsData = response.data.data;
      } else if (response?.data) {
        locationsData = response.data;
      } else if (Array.isArray(response)) {
        locationsData = response;
      }
      
      setLocations(Array.isArray(locationsData) ? locationsData : []);
    } catch (error) {
      console.error("Error fetching locations:", error);
      setError(error.response?.data?.message || "Failed to fetch locations");
      setLocations([]);
      
      // Show error toast
      showToast('error', 'Failed to load locations', 4000);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
  }, []);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle coordinate changes
  const handleCoordinateChange = (e) => {
    const { name, value } = e.target;
    const numValue = value === "" ? "" : parseFloat(value);
    setFormData((prev) => ({
      ...prev,
      [name]: numValue,
    }));
  };

  // Get current location
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      Swal.fire({
        title: 'Getting your location...',
        text: 'Please allow location access',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      navigator.geolocation.getCurrentPosition(
        (position) => {
          Swal.close();
          setFormData((prev) => ({
            ...prev,
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          }));
          showToast('success', 'Location coordinates added!', 2000);
        },
        (error) => {
          Swal.close();
          console.error("Error getting location:", error);
          Swal.fire({
            icon: 'error',
            title: 'Location Error',
            text: 'Could not get your current location. Please enter coordinates manually.',
            confirmButtonColor: '#3b82f6',
          });
        }
      );
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Not Supported',
        text: 'Geolocation is not supported by your browser',
        confirmButtonColor: '#3b82f6',
      });
    }
  };

  // Add new location
  const handleAddLocation = async (e) => {
    e.preventDefault();
    
    if (!formData.label) {
      Swal.fire({
        icon: 'warning',
        title: 'Label Required',
        text: 'Please select a label for your location',
        confirmButtonColor: '#3b82f6',
      });
      return;
    }

    if (!formData.address && (!formData.lat || !formData.lng)) {
      Swal.fire({
        icon: 'warning',
        title: 'Missing Information',
        text: 'Please provide either an address or coordinates',
        confirmButtonColor: '#3b82f6',
      });
      return;
    }

    setIsSubmitting(true);
    
    // Show loading
    Swal.fire({
      title: 'Saving Location...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    try {
      const payload = {
        label: formData.label,
        address: formData.address || "",
        lat: formData.lat || null,
        lng: formData.lng || null,
      };
      
      await addSavedLocationAPI(payload);
      Swal.close();
      
      showToast('success', 'Location saved successfully!', 2000);
      resetForm();
      await fetchLocations();
    } catch (error) {
      Swal.close();
      console.error("Error adding location:", error);
      Swal.fire({
        icon: 'error',
        title: 'Failed to Save',
        text: error.response?.data?.message || 'Failed to save location',
        confirmButtonColor: '#3b82f6',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Update location
  const handleUpdateLocation = async (e) => {
    e.preventDefault();
    
    if (!formData.label) {
      Swal.fire({
        icon: 'warning',
        title: 'Label Required',
        text: 'Please select a label for your location',
        confirmButtonColor: '#3b82f6',
      });
      return;
    }

    setIsSubmitting(true);
    
    Swal.fire({
      title: 'Updating Location...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    try {
      const payload = {
        label: formData.label,
        address: formData.address || "",
        lat: formData.lat || null,
        lng: formData.lng || null,
      };
      
      await updateSavedLocationAPI(editingLocation._id, payload);
      Swal.close();
      
      showToast('success', 'Location updated successfully!', 2000);
      resetForm();
      await fetchLocations();
    } catch (error) {
      Swal.close();
      console.error("Error updating location:", error);
      Swal.fire({
        icon: 'error',
        title: 'Failed to Update',
        text: error.response?.data?.message || 'Failed to update location',
        confirmButtonColor: '#3b82f6',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete location with confirmation
  const handleDeleteLocation = async (id, label) => {
    const result = await Swal.fire({
      title: 'Delete Location?',
      html: `Are you sure you want to delete <strong>${label}</strong>?`,
      text: "This action cannot be undone!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
    });

    if (result.isConfirmed) {
      Swal.fire({
        title: 'Deleting...',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      try {
        await deleteSavedLocationAPI(id);
        Swal.close();
        
        showToast('success', 'Location deleted successfully!', 2000);
        await fetchLocations();
      } catch (error) {
        Swal.close();
        console.error("Error deleting location:", error);
        Swal.fire({
          icon: 'error',
          title: 'Failed to Delete',
          text: error.response?.data?.message || 'Failed to delete location',
          confirmButtonColor: '#3b82f6',
        });
      }
    }
  };

  // Open edit modal
  const openEditModal = (location) => {
    setEditingLocation(location);
    setFormData({
      label: location.label || "",
      address: location.address || "",
      lat: location.lat || "",
      lng: location.lng || "",
    });
    setShowModal(true);
  };

  // Open add modal
  const openAddModal = () => {
    setEditingLocation(null);
    setFormData({
      label: "",
      address: "",
      lat: "",
      lng: "",
    });
    setShowModal(true);
  };

  // Reset form and close modal
  const resetForm = () => {
    setFormData({
      label: "",
      address: "",
      lat: "",
      lng: "",
    });
    setEditingLocation(null);
    setShowModal(false);
    setIsSubmitting(false);
  };

  // Get label icon and color
  const getLabelStyle = (label) => {
    const option = labelOptions.find(opt => opt.value === label);
    return option || labelOptions[4];
  };

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex justify-center items-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading saved locations...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex justify-center items-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md text-center">
          <div className="text-red-500 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">Error Loading Locations</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchLocations}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
            Saved Locations
          </h1>
          <p className="text-gray-500 mt-2">Manage your favorite places</p>
        </div>

        {/* Add Location Button */}
        <div className="mb-6 flex justify-end">
          <button
            onClick={openAddModal}
            className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-blue-600 transition-all duration-300 shadow-md hover:shadow-lg flex items-center gap-2 font-semibold"
          >
            <MdAdd size={20} />
            Add New Location
          </button>
        </div>

        {/* Locations Grid - Handle Empty State */}
        {locations.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="text-gray-400 mb-4">
              <MdLocationOn size={64} className="mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No Saved Locations Yet</h3>
            <p className="text-gray-500 mb-6">Click the "Add New Location" button to save your first location</p>
            <button
              onClick={openAddModal}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center gap-2"
            >
              <MdAdd size={20} />
              Add Your First Location
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {locations.map((location) => {
              if (!location || !location._id) return null;
              
              const labelStyle = getLabelStyle(location.label);
              return (
                <div
                  key={location._id}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                >
                  {/* Card Header */}
                  <div className={`${labelStyle.color} p-4 flex items-center gap-3`}>
                    <div className="text-2xl">{labelStyle.icon}</div>
                    <div>
                      <h3 className="font-bold text-lg">{location.label || "Unnamed"}</h3>
                      <p className="text-xs opacity-75">Saved Location</p>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-4 space-y-3">
                    {location.address && (
                      <div className="flex items-start gap-2">
                        <MdLocationOn className="text-gray-400 mt-1 flex-shrink-0" />
                        <p className="text-sm text-gray-600 break-words">{location.address}</p>
                      </div>
                    )}
                    
                    {(location.lat || location.lng) && (
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-xs text-gray-500 mb-1">Coordinates:</p>
                        <p className="text-sm font-mono text-gray-700">
                          Lat: {location.lat?.toFixed(6) || "N/A"}<br />
                          Lng: {location.lng?.toFixed(6) || "N/A"}
                        </p>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-2 pt-2 border-t border-gray-100">
                      <button
                        onClick={() => openEditModal(location)}
                        className="flex-1 bg-blue-50 text-blue-600 px-3 py-2 rounded-lg hover:bg-blue-100 transition-all duration-200 flex items-center justify-center gap-2 text-sm font-medium"
                      >
                        <MdEdit size={16} />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteLocation(location._id, location.label)}
                        className="flex-1 bg-red-50 text-red-600 px-3 py-2 rounded-lg hover:bg-red-100 transition-all duration-200 flex items-center justify-center gap-2 text-sm font-medium"
                      >
                        <MdDelete size={16} />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal for Add/Edit Location */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" style={{ backdropFilter: "blur(4px)" }}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">
                {editingLocation ? "Edit Location" : "Add New Location"}
              </h2>
              <button
                onClick={resetForm}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <MdClose size={24} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={editingLocation ? handleUpdateLocation : handleAddLocation} className="p-6 space-y-4">
              {/* Label Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location Label *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {labelOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, label: option.value })}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all duration-200 ${
                        formData.label === option.value
                          ? `${option.color} border-current shadow-md`
                          : "bg-white border-gray-300 text-gray-600 hover:border-gray-400"
                      }`}
                    >
                      {option.icon}
                      <span className="text-sm font-medium">{option.value}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address (Optional)
                </label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  rows="3"
                  placeholder="Enter full address"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                />
              </div>

              {/* OR Divider */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">OR</span>
                </div>
              </div>

              {/* Coordinates */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Coordinates (Optional)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Latitude</label>
                    <input
                      type="number"
                      name="lat"
                      value={formData.lat}
                      onChange={handleCoordinateChange}
                      step="any"
                      placeholder="e.g., 28.6139"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Longitude</label>
                    <input
                      type="number"
                      name="lng"
                      value={formData.lng}
                      onChange={handleCoordinateChange}
                      step="any"
                      placeholder="e.g., 77.2090"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={getCurrentLocation}
                  className="mt-2 text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <MdLocationOn size={14} />
                  Use my current location
                </button>
              </div>

              {/* Form Actions */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-all duration-200 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-blue-500 text-white px-4 py-2 rounded-lg hover:from-blue-700 hover:to-blue-600 transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      {editingLocation ? <FaSave /> : <MdAdd />}
                      {editingLocation ? "Update Location" : "Save Location"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SavedLocations;
import { useEffect, useState } from "react";
import axios from "axios";
import { 
  User, 
  Phone, 
  Mail, 
  Camera, 
  Lock, 
  Trash2, 
  Save,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  FileText,
  Shield,
  Check,
  X,
  Upload,
  Clock,
  AlertTriangle,
  Power,
  PowerOff,
  Circle
} from "lucide-react";

const DriverProfile = () => {
  const [driver, setDriver] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [passwordUpdating, setPasswordUpdating] = useState(false);
  const [documentUploading, setDocumentUploading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfPassword, setShowConfPassword] = useState(false);
  const [selfiePreview, setSelfiePreview] = useState(null);

  const [profileData, setProfileData] = useState({
    fullName: "",
    phoneNumber: "",
    email: "",
  });

  const [selfie, setSelfie] = useState(null);

  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
    confPassword: "",
  });

  const [documents, setDocuments] = useState({
    vehicleRC: null,
    vehicleInsurance: null,
    drivingLicense: null,
  });

  const [documentPreviews, setDocumentPreviews] = useState({
    vehicleRC: null,
    vehicleInsurance: null,
    drivingLicense: null,
  });

  // Fetch Current Driver
  const getProfile = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        "https://ride-app-backend-uydz.onrender.com/api/v1/driver/driverProfile",
        {
          withCredentials: true,
        }
      );

      setDriver(res.data.data);
      setProfileData({
        fullName: res.data.data.fullName || "",
        phoneNumber: res.data.data.phoneNumber || "",
        email: res.data.data.email || "",
      });
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProfile();
  }, []);

  // Handle selfie change
  const handleSelfieChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelfie(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelfiePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle document change
  const handleDocumentChange = (e, documentType) => {
    const file = e.target.files[0];
    if (file) {
      setDocuments({
        ...documents,
        [documentType]: file,
      });
      const reader = new FileReader();
      reader.onloadend = () => {
        setDocumentPreviews({
          ...documentPreviews,
          [documentType]: reader.result,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  // Update Profile
  const updateProfile = async (e) => {
    e.preventDefault();
    setUpdating(true);

    try {
      const formData = new FormData();
      formData.append("fullName", profileData.fullName);
      formData.append("phoneNumber", profileData.phoneNumber);
      formData.append("email", profileData.email);

      if (selfie) {
        formData.append("selfie", selfie);
      }

      const res = await axios.patch(
        "https://ride-app-backend-uydz.onrender.com/api/v1/driver/UpdateProfile",
        formData,
        {
          withCredentials: true,
        }
      );

      alert(res.data.message);
      await getProfile();
      setSelfie(null);
      setSelfiePreview(null);
    } catch (error) {
      console.log(error);
      alert(error?.response?.data?.message);
    } finally {
      setUpdating(false);
    }
  };

  // Upload Documents
  const uploadDocuments = async (e) => {
    e.preventDefault();
    setDocumentUploading(true);

    try {
      const formData = new FormData();
      
      if (documents.vehicleRC) {
        formData.append("vehicleRC", documents.vehicleRC);
      }
      if (documents.vehicleInsurance) {
        formData.append("vehicleInsurance", documents.vehicleInsurance);
      }
      if (documents.drivingLicense) {
        formData.append("drivingLicense", documents.drivingLicense);
      }

      const res = await axios.post(
        "https://ride-app-backend-uydz.onrender.com/api/v1/driver/uploadDocument",
        formData,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      alert(res.data.message);
      await getProfile();
      
      // Reset document states
      setDocuments({
        vehicleRC: null,
        vehicleInsurance: null,
        drivingLicense: null,
      });
      setDocumentPreviews({
        vehicleRC: null,
        vehicleInsurance: null,
        drivingLicense: null,
      });
    } catch (error) {
      console.log(error);
      alert(error?.response?.data?.message || "Failed to upload documents");
    } finally {
      setDocumentUploading(false);
    }
  };

  // Verify Documents
  const verifyDocuments = async () => {
    setVerifying(true);

    try {
      const res = await axios.patch(
        "https://ride-app-backend-uydz.onrender.com/api/v1/driver/verifyDocument",
        {},
        {
          withCredentials: true,
        }
      );

      alert(res.data.message);
      await getProfile();
    } catch (error) {
      console.log(error);
      alert(error?.response?.data?.message || "Verification failed");
    } finally {
      setVerifying(false);
    }
  };

  // Toggle Availability
  const toggleAvailability = async () => {
    setStatusUpdating(true);

    try {
      const currentStatus = driver?.driverStatus || "Offline";
      const newStatus = currentStatus === "Online" ? "Offline" : "Online";

      const res = await axios.patch(
        "https://ride-app-backend-uydz.onrender.com/api/v1/driver/toggleAvailability",
        { driverStatus: newStatus },
        {
          withCredentials: true,
        }
      );

      alert(res.data.message);
      await getProfile();
    } catch (error) {
      console.log(error);
      alert(error?.response?.data?.message || "Failed to update status");
    } finally {
      setStatusUpdating(false);
    }
  };

  // Get driver status
  const getDriverStatus = async () => {
    try {
      const res = await axios.get(
        "https://ride-app-backend-uydz.onrender.com/api/v1/driver/get-status",
        {
          withCredentials: true,
        }
      );
      setDriver(res.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  // Change Password
  const changePassword = async (e) => {
    e.preventDefault();
    setPasswordUpdating(true);

    try {
      const res = await axios.patch(
        "https://ride-app-backend-uydz.onrender.com/api/v1/driver/changePassword",
        passwordData,
        {
          withCredentials: true,
        }
      );

      alert(res.data.message);

      setPasswordData({
        oldPassword: "",
        newPassword: "",
        confPassword: "",
      });
    } catch (error) {
      console.log(error);
      alert(error?.response?.data?.message);
    } finally {
      setPasswordUpdating(false);
    }
  };

  // Delete Account
  const deleteAccount = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete your account? This action cannot be undone."
    );

    if (!confirmDelete) return;

    try {
      const res = await axios.delete(
        "https://ride-app-backend-uydz.onrender.com/api/v1/driver/deleteProfile",
        {
          withCredentials: true,
        }
      );

      alert(res.data.message);
      localStorage.clear();
      sessionStorage.clear();
      window.location.href = "/";
    } catch (error) {
      console.log(error);
      alert(error?.response?.data?.message);
    }
  };

  // Get verification status badge
  const getVerificationBadge = () => {
    if (!driver) return null;
    
    if (driver.isVerified) {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-green-100 text-green-800">
          <Check className="w-4 h-4 mr-1" />
          Verified
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-yellow-100 text-yellow-800">
          <Clock className="w-4 h-4 mr-1" />
          Pending Verification
        </span>
      );
    }
  };

  // Get availability status badge
  const getAvailabilityBadge = () => {
    if (!driver) return null;
    
    const isOnline = driver.driverStatus === "Online";
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${
        isOnline ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
      }`}>
        <Circle className={`w-3 h-3 mr-1 ${isOnline ? 'text-green-500' : 'text-red-500'}`} fill="currentColor" />
        {driver.driverStatus || "Offline"}
      </span>
    );
  };

  // Check if any document is uploaded
  const hasDocuments = () => {
    return documents.vehicleRC || documents.vehicleInsurance || documents.drivingLicense;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
          <p className="text-gray-600 font-medium">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800">Driver Profile</h1>
          <p className="text-gray-500 mt-1">Manage your account settings</p>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-xl shadow-blue-100/50 p-8 hover:shadow-2xl transition-shadow duration-300">
          <div className="flex flex-col lg:flex-row items-center gap-6">
            <div className="relative group">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 p-1">
                <img
                  src={
                    selfiePreview ||
                    driver?.selfie ||
                    "https://ui-avatars.com/api/?name=" + (driver?.fullName || "Driver") + "&size=128&background=3b82f6&color=fff"
                  }
                  alt="Driver"
                  className="w-full h-full rounded-full object-cover border-4 border-white"
                />
              </div>
              <div className="absolute bottom-1 right-1 bg-blue-600 text-white p-2 rounded-full shadow-lg border-2 border-white">
                <Camera className="w-4 h-4" />
              </div>
            </div>

            <div className="flex-1 text-center lg:text-left">
              <div className="flex flex-col lg:flex-row items-center gap-3">
                <h2 className="text-2xl font-bold text-gray-800">{driver?.fullName}</h2>
                {getVerificationBadge()}
                {getAvailabilityBadge()}
              </div>
              <div className="flex flex-col md:flex-row gap-3 mt-2 text-gray-600">
                <div className="flex items-center gap-2 justify-center lg:justify-start">
                  <Phone className="w-4 h-4 text-blue-500" />
                  <span>{driver?.phoneNumber}</span>
                </div>
                <div className="flex items-center gap-2 justify-center lg:justify-start">
                  <Mail className="w-4 h-4 text-blue-500" />
                  <span>{driver?.email}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 w-full lg:w-auto">
              <div className="px-4 py-2 bg-green-50 text-green-700 rounded-full text-sm font-semibold border border-green-200 text-center">
                <span className="flex items-center justify-center gap-1">
                  <CheckCircle className="w-4 h-4" />
                  Active Account
                </span>
              </div>
            </div>
          </div>

          {/* Availability Toggle */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">Availability Status</h3>
                <p className="text-sm text-gray-500">
                  Toggle your availability to start or stop receiving ride requests
                </p>
              </div>
              <button
                onClick={toggleAvailability}
                disabled={statusUpdating}
                className={`relative inline-flex items-center px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:-translate-y-0.5 ${
                  driver?.driverStatus === "Online"
                    ? "bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:shadow-lg hover:shadow-green-500/30"
                    : "bg-gradient-to-r from-gray-600 to-gray-700 text-white hover:shadow-lg hover:shadow-gray-500/30"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {statusUpdating ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    {driver?.driverStatus === "Online" ? (
                      <>
                        <Power className="w-5 h-5 mr-2" />
                        Go Offline
                      </>
                    ) : (
                      <>
                        <PowerOff className="w-5 h-5 mr-2" />
                        Go Online
                      </>
                    )}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Update Profile */}
        <div className="bg-white rounded-2xl shadow-xl shadow-blue-100/50 p-8 hover:shadow-2xl transition-shadow duration-300">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-100 rounded-lg">
              <User className="w-5 h-5 text-blue-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Update Profile</h2>
          </div>

          <form onSubmit={updateProfile} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Full Name</label>
                <input
                  type="text"
                  placeholder="Full Name"
                  value={profileData.fullName}
                  onChange={(e) =>
                    setProfileData({
                      ...profileData,
                      fullName: e.target.value,
                    })
                  }
                  className="w-full border border-gray-300 px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Phone Number</label>
                <input
                  type="text"
                  placeholder="Phone Number"
                  value={profileData.phoneNumber}
                  onChange={(e) =>
                    setProfileData({
                      ...profileData,
                      phoneNumber: e.target.value,
                    })
                  }
                  className="w-full border border-gray-300 px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium text-gray-700">Email Address</label>
                <input
                  type="email"
                  placeholder="Email"
                  value={profileData.email}
                  onChange={(e) =>
                    setProfileData({
                      ...profileData,
                      email: e.target.value,
                    })
                  }
                  className="w-full border border-gray-300 px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium text-gray-700">Profile Photo</label>
                <div className="flex items-center gap-4">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleSelfieChange}
                    className="flex-1 border border-gray-300 px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                  {selfiePreview && (
                    <div className="w-16 h-16 rounded-lg overflow-hidden border-2 border-blue-500">
                      <img src={selfiePreview} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={updating}
              className="w-full md:w-auto bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-blue-500/30 transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {updating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Update Profile
                </>
              )}
            </button>
          </form>
        </div>

        {/* Upload Documents */}
        <div className="bg-white rounded-2xl shadow-xl shadow-blue-100/50 p-8 hover:shadow-2xl transition-shadow duration-300">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-purple-100 rounded-lg">
              <FileText className="w-5 h-5 text-purple-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Upload Documents</h2>
            {driver?.isVerified && (
              <span className="ml-auto inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-green-100 text-green-800">
                <Check className="w-4 h-4 mr-1" />
                Verified
              </span>
            )}
          </div>

          <form onSubmit={uploadDocuments} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Vehicle RC</label>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => handleDocumentChange(e, 'vehicleRC')}
                    className="w-full border border-gray-300 px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
                  />
                  {documentPreviews.vehicleRC && (
                    <div className="mt-2 w-full h-20 rounded-lg overflow-hidden border-2 border-purple-500">
                      <img src={documentPreviews.vehicleRC} alt="Vehicle RC Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                  {driver?.vehicleRC && !documentPreviews.vehicleRC && (
                    <div className="mt-2 text-xs text-gray-500 flex items-center gap-1">
                      <Check className="w-3 h-3 text-green-500" />
                      Current document uploaded
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Vehicle Insurance</label>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => handleDocumentChange(e, 'vehicleInsurance')}
                    className="w-full border border-gray-300 px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
                  />
                  {documentPreviews.vehicleInsurance && (
                    <div className="mt-2 w-full h-20 rounded-lg overflow-hidden border-2 border-purple-500">
                      <img src={documentPreviews.vehicleInsurance} alt="Insurance Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                  {driver?.vehicleInsurance && !documentPreviews.vehicleInsurance && (
                    <div className="mt-2 text-xs text-gray-500 flex items-center gap-1">
                      <Check className="w-3 h-3 text-green-500" />
                      Current document uploaded
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Driving License</label>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => handleDocumentChange(e, 'drivingLicense')}
                    className="w-full border border-gray-300 px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
                  />
                  {documentPreviews.drivingLicense && (
                    <div className="mt-2 w-full h-20 rounded-lg overflow-hidden border-2 border-purple-500">
                      <img src={documentPreviews.drivingLicense} alt="License Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                  {driver?.drivingLicense && !documentPreviews.drivingLicense && (
                    <div className="mt-2 text-xs text-gray-500 flex items-center gap-1">
                      <Check className="w-3 h-3 text-green-500" />
                      Current document uploaded
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                disabled={documentUploading || !hasDocuments()}
                className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-purple-500/30 transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {documentUploading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5" />
                    Upload Documents
                  </>
                )}
              </button>

              {!driver?.isVerified && (
                <button
                  type="button"
                  onClick={verifyDocuments}
                  disabled={verifying}
                  className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-green-500/30 transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {verifying ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <Shield className="w-5 h-5" />
                      Verify Documents
                    </>
                  )}
                </button>
              )}
            </div>

            {!driver?.isVerified && (
              <div className="flex items-start gap-2 p-3 bg-yellow-50 rounded-xl border border-yellow-200">
                <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-yellow-700">
                  Upload all required documents and click "Verify Documents" to complete your verification.
                  This process ensures your account is fully authorized.
                </p>
              </div>
            )}

            {driver?.isVerified && (
              <div className="flex items-start gap-2 p-3 bg-green-50 rounded-xl border border-green-200">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-green-700">
                  Your account is fully verified. You have access to all features.
                </p>
              </div>
            )}
          </form>
        </div>

        {/* Change Password */}
        <div className="bg-white rounded-2xl shadow-xl shadow-blue-100/50 p-8 hover:shadow-2xl transition-shadow duration-300">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-green-100 rounded-lg">
              <Lock className="w-5 h-5 text-green-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Change Password</h2>
          </div>

          <form onSubmit={changePassword} className="space-y-5">
            <div className="space-y-4">
              <div className="relative">
                <label className="text-sm font-medium text-gray-700 block mb-2">Current Password</label>
                <div className="relative">
                  <input
                    type={showOldPassword ? "text" : "password"}
                    placeholder="Enter current password"
                    value={passwordData.oldPassword}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        oldPassword: e.target.value,
                      })
                    }
                    className="w-full border border-gray-300 px-4 py-3 pr-12 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                  />
                  <button
                    type="button"
                    onClick={() => setShowOldPassword(!showOldPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showOldPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="relative">
                <label className="text-sm font-medium text-gray-700 block mb-2">New Password</label>
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    placeholder="Enter new password"
                    value={passwordData.newPassword}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        newPassword: e.target.value,
                      })
                    }
                    className="w-full border border-gray-300 px-4 py-3 pr-12 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="relative">
                <label className="text-sm font-medium text-gray-700 block mb-2">Confirm Password</label>
                <div className="relative">
                  <input
                    type={showConfPassword ? "text" : "password"}
                    placeholder="Confirm new password"
                    value={passwordData.confPassword}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        confPassword: e.target.value,
                      })
                    }
                    className="w-full border border-gray-300 px-4 py-3 pr-12 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfPassword(!showConfPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showConfPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={passwordUpdating}
              className="w-full md:w-auto bg-gradient-to-r from-green-600 to-emerald-600 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-green-500/30 transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {passwordUpdating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Lock className="w-5 h-5" />
                  Change Password
                </>
              )}
            </button>
          </form>
        </div>

        {/* Delete Account */}
        <div className="bg-white rounded-2xl shadow-xl shadow-blue-100/50 p-8 hover:shadow-2xl transition-shadow duration-300">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-gray-800">Delete Account</h3>
              <p className="text-sm text-gray-500">Permanently delete your account and all associated data</p>
            </div>
            <button
              onClick={deleteAccount}
              className="bg-gradient-to-r from-red-600 to-rose-600 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-red-500/30 transition-all duration-300 transform hover:-translate-y-0.5 flex items-center gap-2"
            >
              <Trash2 className="w-5 h-5" />
              Delete Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DriverProfile;
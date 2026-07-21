import { useState, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { 
  User, 
  Mail, 
  Phone, 
  CreditCard, 
  Car, 
  Lock, 
  Camera, 
  FileText,
  AlertCircle,
  CheckCircle,
  Loader2,
  Eye,
  EyeOff
} from "lucide-react";

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  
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

  const [fileNames, setFileNames] = useState({
    selfie: "",
    aadharFrontImage: "",
    aadharBackImage: "",
    drivingLicense: "",
    vehicleRC: "",
    vehicleInsurance: "",
  });

  // File input refs for custom styling
  const fileInputRefs = {
    selfie: useRef(null),
    aadharFrontImage: useRef(null),
    aadharBackImage: useRef(null),
    drivingLicense: useRef(null),
    vehicleRC: useRef(null),
    vehicleInsurance: useRef(null),
  };

  const validateForm = () => {
    const errors = {};
    
    // Name validation
    if (!formData.fullName.trim()) {
      errors.fullName = "Full name is required";
    } else if (formData.fullName.length < 3) {
      errors.fullName = "Name must be at least 3 characters";
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!emailRegex.test(formData.email)) {
      errors.email = "Please enter a valid email address";
    }
    
    // Phone validation
    const phoneRegex = /^[0-9]{10}$/;
    if (!formData.phoneNumber.trim()) {
      errors.phoneNumber = "Phone number is required";
    } else if (!phoneRegex.test(formData.phoneNumber)) {
      errors.phoneNumber = "Please enter a valid 10-digit phone number";
    }
    
    // Aadhar validation
    const aadharRegex = /^[0-9]{12}$/;
    if (!formData.aadharNumber.trim()) {
      errors.aadharNumber = "Aadhar number is required";
    } else if (!aadharRegex.test(formData.aadharNumber)) {
      errors.aadharNumber = "Please enter a valid 12-digit Aadhar number";
    }
    
    // Password validation
    if (!formData.password) {
      errors.password = "Password is required";
    } else if (formData.password.length < 8) {
      errors.password = "Password must be at least 8 characters";
    } else if (!/(?=.*[A-Z])/.test(formData.password)) {
      errors.password = "Password must contain at least one uppercase letter";
    } else if (!/(?=.*[a-z])/.test(formData.password)) {
      errors.password = "Password must contain at least one lowercase letter";
    } else if (!/(?=.*\d)/.test(formData.password)) {
      errors.password = "Password must contain at least one number";
    }
    
    // Vehicle number validation
    const vehicleRegex = /^[A-Z]{2}[0-9]{2}[A-Z]{1,2}[0-9]{4}$/;
    if (!formData.vehicleNumber.trim()) {
      errors.vehicleNumber = "Vehicle number is required";
    } else if (!vehicleRegex.test(formData.vehicleNumber.toUpperCase())) {
      errors.vehicleNumber = "Invalid vehicle number format (e.g., MH12AB1234)";
    }
    
    // File validations
    const fileFields = ['selfie', 'aadharFrontImage', 'aadharBackImage', 'drivingLicense', 'vehicleRC', 'vehicleInsurance'];
    const fileTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    const maxSize = 5 * 1024 * 1024; // 5MB
    
    fileFields.forEach(field => {
      if (!formData[field]) {
        errors[field] = `${field.replace(/([A-Z])/g, ' $1').trim()} is required`;
      } else if (!fileTypes.includes(formData[field].type)) {
        errors[field] = "Please upload a valid image (JPEG, PNG, JPG)";
      } else if (formData[field].size > maxSize) {
        errors[field] = "File size must be less than 5MB";
      }
    });
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    
    if (files) {
      const file = files[0];
      setFormData((prev) => ({
        ...prev,
        [name]: file,
      }));
      
      // Update file name for display
      setFileNames((prev) => ({
        ...prev,
        [name]: file.name,
      }));
      
      // Clear error for this field
      setFormErrors((prev) => ({ ...prev, [name]: "" }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
      // Clear error for this field
      setFormErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      setMessage({ type: "error", text: "Please fix all validation errors" });
      return;
    }

    try {
      setLoading(true);
      setMessage({ type: "", text: "" });

      const data = new FormData();
      Object.keys(formData).forEach((key) => {
        if (formData[key] !== null) {
          data.append(key, formData[key]);
        }
      });

      const response = await axios.post(
        "https://ride-app-backend-uydz.onrender.com/api/v1/driver/register",
        data,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          withCredentials: true,
        }
      );

      console.log(response.data);
      setMessage({ type: "success", text: "Driver Registered Successfully! 🎉" });
      
      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate("/login");
      }, 2000);
      
    } catch (error) {
      console.log(error);
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Registration Failed. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (fieldName) => `
    w-full px-4 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-black transition-all
    ${formErrors[fieldName] ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-black'}
  `;

  const FileUploadField = ({ name, label, icon: Icon, required = true }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        <input
          type="file"
          name={name}
          onChange={handleChange}
          ref={fileInputRefs[name]}
          className="hidden"
          accept="image/*"
          required={required}
        />
        <div 
          className={`flex items-center justify-between px-4 py-3 border-2 border-dashed rounded-md cursor-pointer hover:border-gray-500 transition-colors
            ${formErrors[name] ? 'border-red-500 bg-red-50' : 'border-gray-300 bg-gray-50'}
            ${fileNames[name] ? 'border-green-500 bg-green-50' : ''}
          `}
          onClick={() => fileInputRefs[name].current?.click()}
        >
          <div className="flex items-center gap-3">
            <Icon className={`w-5 h-5 ${fileNames[name] ? 'text-green-600' : 'text-gray-400'}`} />
            <span className={`text-sm ${fileNames[name] ? 'text-green-600 font-medium' : 'text-gray-500'}`}>
              {fileNames[name] || `Click to upload ${label.toLowerCase()}`}
            </span>
          </div>
          {fileNames[name] && (
            <CheckCircle className="w-5 h-5 text-green-500" />
          )}
        </div>
        {formErrors[name] && (
          <p className="mt-1 text-sm text-red-500">{formErrors[name]}</p>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-200 py-10 px-4">
      <div className="w-full max-w-2xl">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Driver Registration</h2>
            <p className="text-gray-500 mt-1">Create your driver account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Personal Information Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">Personal Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      name="fullName"
                      placeholder="Enter full name"
                      onChange={handleChange}
                      className={`${inputClass('fullName')} pl-10`}
                      required
                    />
                  </div>
                  {formErrors.fullName && (
                    <p className="mt-1 text-sm text-red-500">{formErrors.fullName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      name="email"
                      placeholder="Enter email"
                      onChange={handleChange}
                      className={`${inputClass('email')} pl-10`}
                      required
                    />
                  </div>
                  {formErrors.email && (
                    <p className="mt-1 text-sm text-red-500">{formErrors.email}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      name="phoneNumber"
                      placeholder="10-digit number"
                      onChange={handleChange}
                      className={`${inputClass('phoneNumber')} pl-10`}
                      maxLength={10}
                      required
                    />
                  </div>
                  {formErrors.phoneNumber && (
                    <p className="mt-1 text-sm text-red-500">{formErrors.phoneNumber}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Aadhar Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      name="aadharNumber"
                      placeholder="12-digit Aadhar"
                      onChange={handleChange}
                      className={`${inputClass('aadharNumber')} pl-10`}
                      maxLength={12}
                      required
                    />
                  </div>
                  {formErrors.aadharNumber && (
                    <p className="mt-1 text-sm text-red-500">{formErrors.aadharNumber}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Vehicle Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">Vehicle Information</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Vehicle Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Car className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    name="vehicleNumber"
                    placeholder="e.g., MH12AB1234"
                    onChange={handleChange}
                    className={`${inputClass('vehicleNumber')} pl-10 uppercase`}
                    required
                  />
                </div>
                {formErrors.vehicleNumber && (
                  <p className="mt-1 text-sm text-red-500">{formErrors.vehicleNumber}</p>
                )}
              </div>
            </div>

            {/* Security */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">Security</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Min 8 characters with uppercase, lowercase & number"
                    onChange={handleChange}
                    className={`${inputClass('password')} pl-10 pr-10`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {formErrors.password && (
                  <p className="mt-1 text-sm text-red-500">{formErrors.password}</p>
                )}
              </div>
            </div>

            {/* Document Upload Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">Documents <span className="text-red-500">*</span></h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FileUploadField 
                  name="selfie" 
                  label="Selfie Photo" 
                  icon={Camera}
                />
                <FileUploadField 
                  name="aadharFrontImage" 
                  label="Aadhar Front" 
                  icon={FileText}
                />
                <FileUploadField 
                  name="aadharBackImage" 
                  label="Aadhar Back" 
                  icon={FileText}
                />
                <FileUploadField 
                  name="drivingLicense" 
                  label="Driving License" 
                  icon={FileText}
                />
                <FileUploadField 
                  name="vehicleRC" 
                  label="Vehicle RC" 
                  icon={FileText}
                />
                <FileUploadField 
                  name="vehicleInsurance" 
                  label="Vehicle Insurance" 
                  icon={FileText}
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white py-3 rounded-md hover:bg-gray-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Registering...
                </>
              ) : (
                "Register Driver"
              )}
            </button>

            {/* Messages */}
            {message.text && (
              <div className={`p-3 rounded-md flex items-center gap-2 ${
                message.type === 'success' 
                  ? 'bg-green-50 text-green-700 border border-green-200' 
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}>
                {message.type === 'success' 
                  ? <CheckCircle className="w-5 h-5" />
                  : <AlertCircle className="w-5 h-5" />
                }
                <p className="text-sm">{message.text}</p>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
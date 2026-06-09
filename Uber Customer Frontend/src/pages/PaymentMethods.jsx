import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import {
  getPaymentMethodsAPI,
  createPaymentMethodAPI,
  updatePaymentMethodAPI,
  removePaymentMethodAPI,
  getTransactionHistoryAPI,
} from "../service/paymentApi.js";
import {
  MdCreditCard,
  MdPayment,
  MdDelete,
  MdAdd,
  MdHistory,
  MdClose,
  MdWallet,
} from "react-icons/md";
import { FaMoneyBillWave, FaCcVisa, FaCcMastercard, FaCcAmex, FaRupeeSign } from "react-icons/fa";
import { SiGooglepay } from "react-icons/si";

import 'sweetalert2/dist/sweetalert2.min.css';

const PaymentMethods = () => {
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [transactionHistory, setTransactionHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [formData, setFormData] = useState({
    methodType: "",
    card_provider: "",
    last4Digit: "",
    cvv_Number: "",
    expiryMonth: "",
    expiryYear: "",
    upiId: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  // Fetch payment methods
  const fetchPaymentMethods = async () => {
    try {
      setLoading(true);
      const response = await getPaymentMethodsAPI();
      
      let methodsData = [];
      if (response?.data?.data) {
        methodsData = response.data.data;
      } else if (response?.data) {
        methodsData = response.data;
      } else if (Array.isArray(response)) {
        methodsData = response;
      }
      
      setPaymentMethods(Array.isArray(methodsData) ? methodsData : []);
    } catch (error) {
      console.error("Error fetching payment methods:", error);
      showToast('error', 'Failed to load payment methods', 4000);
      setPaymentMethods([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch transaction history
  const fetchTransactionHistory = async () => {
    try {
      const response = await getTransactionHistoryAPI();
      
      let transactionsData = [];
      if (response?.data?.data) {
        transactionsData = response.data.data;
      } else if (response?.data) {
        transactionsData = response.data;
      } else if (Array.isArray(response)) {
        transactionsData = response;
      }
      
      setTransactionHistory(Array.isArray(transactionsData) ? transactionsData : []);
      setShowHistoryModal(true);
    } catch (error) {
      console.error("Error fetching transaction history:", error);
      Swal.fire({
        icon: 'error',
        title: 'Failed to Load',
        text: error.response?.data?.message || 'Could not load transaction history',
        confirmButtonColor: '#3b82f6',
      });
    }
  };

  useEffect(() => {
    fetchPaymentMethods();
  }, []);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Create new payment method
  const handleCreatePaymentMethod = async (e) => {
    e.preventDefault();
    
    if (!formData.methodType) {
      Swal.fire({
        icon: 'warning',
        title: 'Payment Method Required',
        text: 'Please select a payment method',
        confirmButtonColor: '#3b82f6',
      });
      return;
    }

    // Validate card details if method is card
    if (formData.methodType === "card") {
      if (!formData.card_provider || !formData.last4Digit || !formData.expiryMonth || !formData.expiryYear) {
        Swal.fire({
          icon: 'warning',
          title: 'Missing Card Details',
          text: 'Please fill in all card details',
          confirmButtonColor: '#3b82f6',
        });
        return;
      }

      // Validate last 4 digits
      if (formData.last4Digit.length !== 4 || !/^\d+$/.test(formData.last4Digit)) {
        Swal.fire({
          icon: 'warning',
          title: 'Invalid Card Number',
          text: 'Last 4 digits must be 4 digits',
          confirmButtonColor: '#3b82f6',
        });
        return;
      }

      // Validate expiry date
      const currentYear = new Date().getFullYear();
      const currentMonth = new Date().getMonth() + 1;
      if (parseInt(formData.expiryYear) < currentYear || 
          (parseInt(formData.expiryYear) === currentYear && parseInt(formData.expiryMonth) < currentMonth)) {
        Swal.fire({
          icon: 'warning',
          title: 'Invalid Expiry Date',
          text: 'Card has expired',
          confirmButtonColor: '#3b82f6',
        });
        return;
      }
    }

    // Validate UPI if method is UPI
    if (formData.methodType === "upi") {
      if (!formData.upiId || !formData.upiId.includes('@')) {
        Swal.fire({
          icon: 'warning',
          title: 'Invalid UPI ID',
          text: 'Please enter a valid UPI ID (e.g., name@bank)',
          confirmButtonColor: '#3b82f6',
        });
        return;
      }
    }

    setIsSubmitting(true);
    
    Swal.fire({
      title: 'Adding Payment Method...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    try {
      const payload = {
        methodType: formData.methodType,
        card_provider: formData.card_provider,
        last4Digit: formData.last4Digit,
        expiryMonth: parseInt(formData.expiryMonth),
        expiryYear: parseInt(formData.expiryYear),
        upiId: formData.upiId,
      };
      
      await createPaymentMethodAPI(payload);
      Swal.close();
      
      showToast('success', 'Payment method added successfully!', 2000);
      resetForm();
      await fetchPaymentMethods();
    } catch (error) {
      Swal.close();
      console.error("Error adding payment method:", error);
      Swal.fire({
        icon: 'error',
        title: 'Failed to Add',
        text: error.response?.data?.message || 'Failed to add payment method',
        confirmButtonColor: '#3b82f6',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Update existing payment method
  const handleUpdatePaymentMethod = async (e) => {
    e.preventDefault();
    
    if (!formData.methodType) {
      Swal.fire({
        icon: 'warning',
        title: 'Payment Method Required',
        text: 'Please select a payment method',
        confirmButtonColor: '#3b82f6',
      });
      return;
    }

    // Validate card details if method is card
    if (formData.methodType === "card") {
      if (!formData.card_provider || !formData.last4Digit || !formData.expiryMonth || !formData.expiryYear) {
        Swal.fire({
          icon: 'warning',
          title: 'Missing Card Details',
          text: 'Please fill in all card details',
          confirmButtonColor: '#3b82f6',
        });
        return;
      }

      // Validate last 4 digits
      if (formData.last4Digit.length !== 4 || !/^\d+$/.test(formData.last4Digit)) {
        Swal.fire({
          icon: 'warning',
          title: 'Invalid Card Number',
          text: 'Last 4 digits must be 4 digits',
          confirmButtonColor: '#3b82f6',
        });
        return;
      }

      // Validate expiry date
      const currentYear = new Date().getFullYear();
      const currentMonth = new Date().getMonth() + 1;
      if (parseInt(formData.expiryYear) < currentYear || 
          (parseInt(formData.expiryYear) === currentYear && parseInt(formData.expiryMonth) < currentMonth)) {
        Swal.fire({
          icon: 'warning',
          title: 'Invalid Expiry Date',
          text: 'Card has expired',
          confirmButtonColor: '#3b82f6',
        });
        return;
      }
    }

    // Validate UPI if method is UPI
    if (formData.methodType === "upi") {
      if (!formData.upiId || !formData.upiId.includes('@')) {
        Swal.fire({
          icon: 'warning',
          title: 'Invalid UPI ID',
          text: 'Please enter a valid UPI ID (e.g., name@bank)',
          confirmButtonColor: '#3b82f6',
        });
        return;
      }
    }

    setIsSubmitting(true);
    
    Swal.fire({
      title: 'Updating Payment Method...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    try {
      const payload = {
        methodType: formData.methodType,
        card_provider: formData.card_provider,
        last4Digit: formData.last4Digit,
        expiryMonth: parseInt(formData.expiryMonth),
        expiryYear: parseInt(formData.expiryYear),
        upiId: formData.upiId,
      };
      
      await updatePaymentMethodAPI(selectedMethod._id, payload);
      Swal.close();
      
      showToast('success', 'Payment method updated successfully!', 2000);
      resetForm();
      await fetchPaymentMethods();
    } catch (error) {
      Swal.close();
      console.error("Error updating payment method:", error);
      Swal.fire({
        icon: 'error',
        title: 'Failed to Update',
        text: error.response?.data?.message || 'Failed to update payment method',
        confirmButtonColor: '#3b82f6',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete payment method
  const handleDeletePaymentMethod = async (id, methodType, last4) => {
    const result = await Swal.fire({
      title: 'Remove Payment Method?',
      html: `Are you sure you want to remove your ${methodType.toUpperCase()} ${last4 ? `ending in ${last4}` : ''}?`,
      text: "This action cannot be undone!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, remove it!',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
    });

    if (result.isConfirmed) {
      Swal.fire({
        title: 'Removing...',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      try {
        await removePaymentMethodAPI(id);
        Swal.close();
        
        showToast('success', 'Payment method removed successfully!', 2000);
        await fetchPaymentMethods();
      } catch (error) {
        Swal.close();
        console.error("Error deleting payment method:", error);
        Swal.fire({
          icon: 'error',
          title: 'Failed to Remove',
          text: error.response?.data?.message || 'Failed to remove payment method',
          confirmButtonColor: '#3b82f6',
        });
      }
    }
  };

  // Open edit modal
  const openEditModal = (method) => {
    setSelectedMethod(method);
    setFormData({
      methodType: method.type,
      card_provider: method.provider || "",
      last4Digit: method.last4Digit || "",
      cvv_Number: "",
      expiryMonth: method.expiryMonth || "",
      expiryYear: method.expiryYear || "",
      upiId: method.upiId || "",
    });
    setShowEditModal(true);
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      methodType: "",
      card_provider: "",
      last4Digit: "",
      cvv_Number: "",
      expiryMonth: "",
      expiryYear: "",
      upiId: "",
    });
    setSelectedMethod(null);
    setShowAddModal(false);
    setShowEditModal(false);
  };

  // Get card icon based on provider
  const getCardIcon = (provider) => {
    switch(provider?.toLowerCase()) {
      case 'visa':
        return <FaCcVisa className="text-3xl text-blue-800" />;
      case 'mastercard':
        return <FaCcMastercard className="text-3xl text-orange-600" />;
      case 'amex':
        return <FaCcAmex className="text-3xl text-blue-600" />;
      default:
        return <MdCreditCard className="text-3xl text-gray-600" />;
    }
  };

  // Get method icon
  const getMethodIcon = (type) => {
    switch(type) {
      case 'cash':
        return <FaMoneyBillWave className="text-3xl text-green-600" />;
      case 'wallet':
        return <MdWallet className="text-3xl text-purple-600" />;
      case 'card':
        return <MdCreditCard className="text-3xl text-blue-600" />;
      case 'upi':
        return <SiGooglepay className="text-3xl text-indigo-600" />;
      default:
        return <MdPayment className="text-3xl text-gray-600" />;
    }
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
            Payment Methods
          </h1>
          <p className="text-gray-500 mt-2">Manage your payment options and view transaction history</p>
        </div>

        {/* Action Buttons */}
        <div className="mb-6 flex gap-4 justify-end">
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-blue-600 transition-all duration-300 shadow-md hover:shadow-lg flex items-center gap-2 font-semibold"
          >
            <MdAdd size={20} />
            Add Payment Method
          </button>
          
          <button
            onClick={fetchTransactionHistory}
            className="bg-gradient-to-r from-gray-600 to-gray-500 text-white px-6 py-3 rounded-xl hover:from-gray-700 hover:to-gray-600 transition-all duration-300 shadow-md hover:shadow-lg flex items-center gap-2 font-semibold"
          >
            <MdHistory size={20} />
            Transaction History
          </button>
        </div>

        {/* Payment Methods Grid */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : paymentMethods.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="text-gray-400 mb-4">
              <MdPayment size={64} className="mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No Payment Methods Added</h3>
            <p className="text-gray-500 mb-6">Add a payment method to start booking rides</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center gap-2"
            >
              <MdAdd size={20} />
              Add Your First Payment Method
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paymentMethods.map((method) => (
              <div
                key={method._id}
                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
              >
                {/* Card Header */}
                <div className="bg-gradient-to-r from-gray-800 to-gray-700 p-4 text-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getMethodIcon(method.type)}
                      <div>
                        <h3 className="font-bold text-lg capitalize">{method.type}</h3>
                        {method.isDefault && (
                          <span className="text-xs bg-green-500 px-2 py-1 rounded-full mt-1 inline-block">Default</span>
                        )}
                      </div>
                    </div>
                    {method.type === 'card' && getCardIcon(method.provider)}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 space-y-3">
                  {method.type === 'card' && (
                    <>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-500">Card Number</span>
                        <span className="text-lg font-mono font-semibold">**** **** **** {method.last4Digit}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-500">Expiry Date</span>
                        <span className="font-medium">{method.expiryMonth}/{method.expiryYear}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-500">Status</span>
                        <span className={`text-sm font-semibold ${method.isActive !== false ? 'text-green-600' : 'text-red-600'}`}>
                          {method.isActive !== false ? 'Active' : 'Expired'}
                        </span>
                      </div>
                    </>
                  )}

                  {method.type === 'upi' && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500">UPI ID</span>
                      <span className="font-medium">{method.upiId}</span>
                    </div>
                  )}

                  {method.type === 'cash' && (
                    <div className="text-center py-4">
                      <p className="text-gray-600">Pay with cash on pickup</p>
                      <p className="text-sm text-green-600 mt-2">✓ No additional fees</p>
                    </div>
                  )}

                  {method.type === 'wallet' && (
                    <div className="text-center py-4">
                      <p className="text-gray-600">Pay using your wallet balance</p>
                      <p className="text-sm text-purple-600 mt-2">✓ Instant payment</p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-2 pt-2 border-t border-gray-100">
                    <button
                      onClick={() => openEditModal(method)}
                      className="flex-1 bg-blue-50 text-blue-600 px-3 py-2 rounded-lg hover:bg-blue-100 transition-all duration-200 flex items-center justify-center gap-2 text-sm font-medium"
                    >
                      <MdAdd size={16} />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeletePaymentMethod(method._id, method.type, method.last4Digit)}
                      className="flex-1 bg-red-50 text-red-600 px-3 py-2 rounded-lg hover:bg-red-100 transition-all duration-200 flex items-center justify-center gap-2 text-sm font-medium"
                    >
                      <MdDelete size={16} />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Payment Method Modal (Create) */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" style={{ backdropFilter: "blur(4px)" }}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">Add Payment Method</h2>
              <button
                onClick={resetForm}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <MdClose size={24} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleCreatePaymentMethod} className="p-6 space-y-4">
              {/* Payment Method Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Payment Method *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {['cash', 'wallet', 'card', 'upi'].map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setFormData({ ...formData, methodType: method })}
                      className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all duration-200 capitalize ${
                        formData.methodType === method
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-300 text-gray-600 hover:border-gray-400'
                      }`}
                    >
                      {getMethodIcon(method)}
                      <span className="font-medium">{method}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Card Details (shown only when card is selected) */}
              {formData.methodType === 'card' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Card Provider *
                    </label>
                    <select
                      name="card_provider"
                      value={formData.card_provider}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      required
                    >
                      <option value="">Select Provider</option>
                      <option value="visa">Visa</option>
                      <option value="mastercard">Mastercard</option>
                      <option value="amex">American Express</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Last 4 Digits *
                    </label>
                    <input
                      type="text"
                      name="last4Digit"
                      value={formData.last4Digit}
                      onChange={handleInputChange}
                      maxLength="4"
                      pattern="\d{4}"
                      placeholder="1234"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Expiry Month *
                      </label>
                      <select
                        name="expiryMonth"
                        value={formData.expiryMonth}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        required
                      >
                        <option value="">Month</option>
                        {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                          <option key={month} value={month}>{month.toString().padStart(2, '0')}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Expiry Year *
                      </label>
                      <select
                        name="expiryYear"
                        value={formData.expiryYear}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        required
                      >
                        <option value="">Year</option>
                        {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() + i).map(year => (
                          <option key={year} value={year}>{year}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}

              {/* UPI Details (shown only when UPI is selected) */}
              {formData.methodType === 'upi' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    UPI ID *
                  </label>
                  <input
                    type="text"
                    name="upiId"
                    value={formData.upiId}
                    onChange={handleInputChange}
                    placeholder="username@bankname"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">Example: yourname@okhdfcbank</p>
                </div>
              )}

              {/* Cash/Wallet Info */}
              {formData.methodType === 'cash' && (
                <div className="bg-green-50 rounded-lg p-4 text-center">
                  <FaMoneyBillWave className="text-4xl text-green-600 mx-auto mb-2" />
                  <p className="text-green-800 font-medium">Cash on Pickup</p>
                  <p className="text-sm text-green-600 mt-1">Pay directly to the driver when they arrive</p>
                </div>
              )}

              {formData.methodType === 'wallet' && (
                <div className="bg-purple-50 rounded-lg p-4 text-center">
                  <MdWallet className="text-4xl text-purple-600 mx-auto mb-2" />
                  <p className="text-purple-800 font-medium">Wallet Payment</p>
                  <p className="text-sm text-purple-600 mt-1">Pay using your ride wallet balance</p>
                </div>
              )}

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
                      Adding...
                    </>
                  ) : (
                    <>
                      <MdAdd size={18} />
                      Add Payment Method
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Payment Method Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" style={{ backdropFilter: "blur(4px)" }}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">Edit Payment Method</h2>
              <button
                onClick={resetForm}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <MdClose size={24} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleUpdatePaymentMethod} className="p-6 space-y-4">
              {/* Payment Method Selection (disabled on edit) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Method
                </label>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  {getMethodIcon(formData.methodType)}
                  <span className="font-medium capitalize">{formData.methodType}</span>
                </div>
              </div>

              {/* Card Details */}
              {formData.methodType === 'card' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Card Provider *
                    </label>
                    <select
                      name="card_provider"
                      value={formData.card_provider}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      required
                    >
                      <option value="">Select Provider</option>
                      <option value="visa">Visa</option>
                      <option value="mastercard">Mastercard</option>
                      <option value="amex">American Express</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Last 4 Digits *
                    </label>
                    <input
                      type="text"
                      name="last4Digit"
                      value={formData.last4Digit}
                      onChange={handleInputChange}
                      maxLength="4"
                      pattern="\d{4}"
                      placeholder="1234"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Expiry Month *
                      </label>
                      <select
                        name="expiryMonth"
                        value={formData.expiryMonth}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        required
                      >
                        <option value="">Month</option>
                        {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                          <option key={month} value={month}>{month.toString().padStart(2, '0')}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Expiry Year *
                      </label>
                      <select
                        name="expiryYear"
                        value={formData.expiryYear}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        required
                      >
                        <option value="">Year</option>
                        {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() + i).map(year => (
                          <option key={year} value={year}>{year}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}

              {/* UPI Details */}
              {formData.methodType === 'upi' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    UPI ID *
                  </label>
                  <input
                    type="text"
                    name="upiId"
                    value={formData.upiId}
                    onChange={handleInputChange}
                    placeholder="username@bankname"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    required
                  />
                </div>
              )}

              {/* Cash/Wallet Info */}
              {(formData.methodType === 'cash' || formData.methodType === 'wallet') && (
                <div className={`rounded-lg p-4 text-center ${
                  formData.methodType === 'cash' ? 'bg-green-50' : 'bg-purple-50'
                }`}>
                  {formData.methodType === 'cash' ? (
                    <>
                      <FaMoneyBillWave className="text-4xl text-green-600 mx-auto mb-2" />
                      <p className="text-green-800 font-medium">Cash on Pickup</p>
                    </>
                  ) : (
                    <>
                      <MdWallet className="text-4xl text-purple-600 mx-auto mb-2" />
                      <p className="text-purple-800 font-medium">Wallet Payment</p>
                    </>
                  )}
                </div>
              )}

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
                      Updating...
                    </>
                  ) : (
                    <>
                      <MdAdd size={18} />
                      Update Payment Method
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Transaction History Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" style={{ backdropFilter: "blur(4px)" }}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <MdHistory size={24} />
                Transaction History
              </h2>
              <button
                onClick={() => setShowHistoryModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <MdClose size={24} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              {transactionHistory.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-gray-400 mb-4">
                    <MdHistory size={64} className="mx-auto" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-600 mb-2">No Transactions Found</h3>
                  <p className="text-gray-500">Your transaction history will appear here</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {transactionHistory.map((transaction, index) => (
                    <div
                      key={transaction._id || index}
                      className="bg-gray-50 rounded-xl p-4 hover:shadow-md transition-all duration-200"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-semibold text-gray-800">Ride #{transaction._id?.slice(-6) || 'N/A'}</p>
                          <p className="text-sm text-gray-500">{formatDate(transaction.createdAt)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-green-600 flex items-center gap-1">
                            <FaRupeeSign size={14} />
                            {transaction.fare || 'N/A'}
                          </p>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            transaction.status === 'completed' 
                              ? 'bg-green-100 text-green-700'
                              : transaction.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {transaction.status || 'Completed'}
                          </span>
                        </div>
                      </div>
                      
                      {(transaction.pickup || transaction.destination) && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          {transaction.pickup && (
                            <div className="flex items-start gap-2 text-sm mb-2">
                              <span className="text-green-600 font-medium">Pickup:</span>
                              <span className="text-gray-600">{transaction.pickup.address || 'Location selected'}</span>
                            </div>
                          )}
                          {transaction.destination && (
                            <div className="flex items-start gap-2 text-sm">
                              <span className="text-red-600 font-medium">Drop:</span>
                              <span className="text-gray-600">{transaction.destination.address || 'Location selected'}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentMethods;
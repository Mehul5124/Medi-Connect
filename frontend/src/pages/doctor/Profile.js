import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { toast } from 'react-toastify';

const Profile = () => {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    specialization: '',
    qualification: '',
    experience: '',
    licenseNumber: '',
    consultationFee: '',
    bio: '',
    address: '',
    city: '',
    state: '',
    pincode: ''
  });

  // Load profile data on component mount and when user changes
  useEffect(() => {
    const loadProfileData = async () => {
      try {
        // Fetch fresh user data from API
        const response = await api.get('/users/profile');
        const userData = response.data.data;
        
        // Update context
        setUser(userData);
        
        // Update form data
        setFormData({
          firstName: userData.firstName || '',
          lastName: userData.lastName || '',
          email: userData.email || '',
          phone: userData.phone || '',
          specialization: userData.specialization || '',
          qualification: userData.qualification || '',
          experience: userData.experience || '',
          licenseNumber: userData.licenseNumber || '',
          consultationFee: userData.consultationFee || '',
          bio: userData.bio || '',
          address: userData.address || '',
          city: userData.city || '',
          state: userData.state || '',
          pincode: userData.pincode || ''
        });
      } catch (error) {
        console.error('Error loading profile:', error);
      }
    };

    loadProfileData();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      const response = await api.put('/users/profile', formData);
      
      if (response.data.status === 'success') {
        // Update local user state
        const updatedUser = response.data.data.user;
        setUser(updatedUser);
        
        // Also update form data to reflect the saved changes
        setFormData({
          firstName: updatedUser.firstName || '',
          lastName: updatedUser.lastName || '',
          email: updatedUser.email || '',
          phone: updatedUser.phone || '',
          specialization: updatedUser.specialization || '',
          qualification: updatedUser.qualification || '',
          experience: updatedUser.experience || '',
          licenseNumber: updatedUser.licenseNumber || '',
          consultationFee: updatedUser.consultationFee || '',
          bio: updatedUser.bio || '',
          address: updatedUser.address || '',
          city: updatedUser.city || '',
          state: updatedUser.state || '',
          pincode: updatedUser.pincode || ''
        });
        
        toast.success('Profile updated successfully!');
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to update profile';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    // Reset form data to original user data
    setFormData({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      email: user.email || '',
      phone: user.phone || '',
      specialization: user.specialization || '',
      qualification: user.qualification || '',
      experience: user.experience || '',
      licenseNumber: user.licenseNumber || '',
      consultationFee: user.consultationFee || '',
      bio: user.bio || '',
      address: user.address || '',
      city: user.city || '',
      state: user.state || '',
      pincode: user.pincode || ''
    });
    setIsEditing(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6 relative overflow-hidden">
      {/* Animation Styles */}
      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(20px, -50px) scale(1.1); }
          50% { transform: translate(-20px, 20px) scale(0.9); }
          75% { transform: translate(50px, 50px) scale(1.05); }
        }
        .animate-blob {
          animation: blob 15s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        @keyframes fadeInDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-down {
          animation: fadeInDown 0.6s ease-out forwards;
        }
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.6s ease-out forwards;
        }
      `}</style>

      {/* Animated Background */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-32 left-1/2 w-96 h-96 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Back to Dashboard Button */}
        <div className="mb-6 animate-fade-in-down">
          <button
            onClick={() => navigate('/doctor/dashboard')}
            className="flex items-center text-blue-600 hover:text-purple-600 font-medium transition-all duration-300 transform hover:translate-x-1 group"
          >
            <svg className="w-5 h-5 mr-2 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Dashboard
          </button>
        </div>

        {/* Header */}
        <div className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl p-8 mb-6 border border-white/20 animate-fade-in-down">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-28 h-28 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center text-white text-4xl font-bold mr-6 shadow-lg">
                Dr. {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                  Dr. {user?.firstName} {user?.lastName}
                </h1>
                <p className="text-lg font-bold text-purple-600 mb-3">🩺 {user?.specialization}</p>
                <div className="flex items-center gap-4 text-sm text-gray-700">
                  <span className="flex items-center backdrop-blur-sm bg-yellow-50 px-3 py-1 rounded-lg">
                    <svg className="w-4 h-4 mr-1 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span className="font-bold">{user?.rating?.toFixed(1) || '0.0'}</span> <span className="ml-1 text-gray-600">({user?.totalRatings || 0})</span>
                  </span>
                  <span className="flex items-center backdrop-blur-sm bg-blue-50 px-3 py-1 rounded-lg">
                    <svg className="w-4 h-4 mr-1 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <span className="font-bold">{user?.experience || 0}</span> <span className="ml-1 text-gray-600">years</span>
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-2 font-medium">
                  📋 License: <span className="text-gray-800">{user?.licenseNumber}</span>
                </p>
              </div>
            </div>
            <button
              onClick={() => isEditing ? handleCancel() : setIsEditing(true)}
              className={`px-8 py-3 rounded-xl font-bold transition-all duration-300 transform hover:scale-105 shadow-lg ${
                isEditing
                  ? 'backdrop-blur-sm bg-gray-100 hover:bg-gray-200 text-gray-700'
                  : 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white'
              }`}
            >
              {isEditing ? '✕ Cancel' : '✏️ Edit Profile'}
            </button>
          </div>
        </div>

        {/* Profile Form */}
        <form onSubmit={handleSubmit} className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl p-8 mb-6 border border-white/20 animate-fade-in-up">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6 flex items-center">
            <span className="p-3 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl mr-3">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </span>
            Personal Information
          </h2>

          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                First Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                disabled={!isEditing}
                required
                className={`w-full px-5 py-3 border-2 rounded-xl font-medium transition-all duration-300 ${
                  !isEditing 
                    ? 'backdrop-blur-sm bg-gray-50/80 text-gray-700 border-gray-200 cursor-not-allowed' 
                    : 'bg-white/80 border-blue-200 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-blue-300'
                }`}
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Last Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                disabled={!isEditing}
                required
                className={`w-full px-5 py-3 border-2 rounded-xl font-medium transition-all duration-300 ${
                  !isEditing 
                    ? 'backdrop-blur-sm bg-gray-50/80 text-gray-700 border-gray-200 cursor-not-allowed' 
                    : 'bg-white/80 border-blue-200 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-blue-300'
                }`}
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                disabled={!isEditing}
                required
                className={`w-full px-5 py-3 border-2 rounded-xl font-medium transition-all duration-300 ${
                  !isEditing 
                    ? 'backdrop-blur-sm bg-gray-50/80 text-gray-700 border-gray-200 cursor-not-allowed' 
                    : 'bg-white/80 border-blue-200 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-blue-300'
                }`}
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Phone <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                disabled={!isEditing}
                required
                className={`w-full px-5 py-3 border-2 rounded-xl font-medium transition-all duration-300 ${
                  !isEditing 
                    ? 'backdrop-blur-sm bg-gray-50/80 text-gray-700 border-gray-200 cursor-not-allowed' 
                    : 'bg-white/80 border-blue-200 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-blue-300'
                }`}
              />
            </div>
          </div>

          {/* Professional Info */}
          <h3 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4 mt-8 flex items-center">
            <span className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg mr-3">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </span>
            Professional Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Specialization <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="specialization"
                value={formData.specialization}
                onChange={handleChange}
                disabled={!isEditing}
                required
                className={`w-full px-5 py-3 border-2 rounded-xl font-medium transition-all duration-300 ${
                  !isEditing 
                    ? 'backdrop-blur-sm bg-gray-50/80 text-gray-700 border-gray-200 cursor-not-allowed' 
                    : 'bg-white/80 border-blue-200 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-blue-300'
                }`}
                placeholder="e.g., Cardiologist, Dermatologist"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Qualification <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="qualification"
                value={formData.qualification}
                onChange={handleChange}
                disabled={!isEditing}
                required
                className={`w-full px-5 py-3 border-2 rounded-xl font-medium transition-all duration-300 ${
                  !isEditing 
                    ? 'backdrop-blur-sm bg-gray-50/80 text-gray-700 border-gray-200 cursor-not-allowed' 
                    : 'bg-white/80 border-blue-200 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-blue-300'
                }`}
                placeholder="e.g., MBBS, MD"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Experience (Years) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="experience"
                value={formData.experience}
                onChange={handleChange}
                disabled={!isEditing}
                required
                min="0"
                className={`w-full px-5 py-3 border-2 rounded-xl font-medium transition-all duration-300 ${
                  !isEditing 
                    ? 'backdrop-blur-sm bg-gray-50/80 text-gray-700 border-gray-200 cursor-not-allowed' 
                    : 'bg-white/80 border-blue-200 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-blue-300'
                }`}
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                License Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="licenseNumber"
                value={formData.licenseNumber}
                onChange={handleChange}
                disabled={true}
                required
                className="w-full px-5 py-3 border-2 rounded-xl font-medium backdrop-blur-sm bg-gray-100/80 text-gray-500 border-gray-300 cursor-not-allowed"
                title="License number cannot be changed"
              />
              <p className="text-xs text-gray-500 mt-1 font-medium">🔒 License number cannot be modified</p>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Consultation Fee (₹) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="consultationFee"
                value={formData.consultationFee}
                onChange={handleChange}
                disabled={!isEditing}
                required
                min="0"
                className={`w-full px-5 py-3 border-2 rounded-xl font-medium transition-all duration-300 ${
                  !isEditing 
                    ? 'backdrop-blur-sm bg-gray-50/80 text-gray-700 border-gray-200 cursor-not-allowed' 
                    : 'bg-white/80 border-blue-200 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-blue-300'
                }`}
              />
            </div>
          </div>

          {/* Bio */}
          <div className="mb-6">
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Bio / About
            </label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              disabled={!isEditing}
              rows="4"
              className={`w-full px-5 py-3 border-2 rounded-xl font-medium transition-all duration-300 ${
                !isEditing 
                  ? 'backdrop-blur-sm bg-gray-50/80 text-gray-700 border-gray-200 cursor-not-allowed' 
                  : 'bg-white/80 border-blue-200 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-blue-300'
              }`}
              placeholder="Tell patients about yourself, your expertise, and approach to healthcare..."
            />
          </div>

          {/* Address Info */}
          <h3 className="text-xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent mb-4 mt-8 flex items-center">
            <span className="p-2 bg-gradient-to-br from-green-500 to-teal-500 rounded-lg mr-3">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </span>
            Clinic Address
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Address
              </label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                disabled={!isEditing}
                rows="3"
                className={`w-full px-5 py-3 border-2 rounded-xl font-medium transition-all duration-300 ${
                  !isEditing 
                    ? 'backdrop-blur-sm bg-gray-50/80 text-gray-700 border-gray-200 cursor-not-allowed' 
                    : 'bg-white/80 border-blue-200 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-blue-300'
                }`}
                placeholder="Clinic address, building, street"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                City
              </label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full px-5 py-3 border-2 rounded-xl font-medium transition-all duration-300 ${
                  !isEditing 
                    ? 'backdrop-blur-sm bg-gray-50/80 text-gray-700 border-gray-200 cursor-not-allowed' 
                    : 'bg-white/80 border-blue-200 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-blue-300'
                }`}
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                State
              </label>
              <input
                type="text"
                name="state"
                value={formData.state}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full px-5 py-3 border-2 rounded-xl font-medium transition-all duration-300 ${
                  !isEditing 
                    ? 'backdrop-blur-sm bg-gray-50/80 text-gray-700 border-gray-200 cursor-not-allowed' 
                    : 'bg-white/80 border-blue-200 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-blue-300'
                }`}
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Pincode
              </label>
              <input
                type="text"
                name="pincode"
                value={formData.pincode}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full px-5 py-3 border-2 rounded-xl font-medium transition-all duration-300 ${
                  !isEditing 
                    ? 'backdrop-blur-sm bg-gray-50/80 text-gray-700 border-gray-200 cursor-not-allowed' 
                    : 'bg-white/80 border-blue-200 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-blue-300'
                }`}
              />
            </div>
          </div>

          {/* Action Buttons */}
          {isEditing && (
            <div className="flex items-center justify-end space-x-4 mt-8 pt-6 border-t-2 border-gray-200">
              <button
                type="button"
                onClick={handleCancel}
                className="px-8 py-3 backdrop-blur-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg"
              >
                ✕ Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white rounded-xl font-bold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? '💾 Saving...' : '💾 Save Changes'}
              </button>
            </div>
          )}
        </form>

        {/* Stats & Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Professional Summary */}
          <div className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl p-6 border border-white/20 animate-fade-in-up">
            <h3 className="text-lg font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4 flex items-center">
              <svg className="w-5 h-5 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Professional Summary
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-3 border-b-2 border-gray-100">
                <span className="text-gray-600 font-medium">Specialization:</span>
                <span className="font-bold text-purple-600 text-right text-sm">
                  {user?.specialization}
                </span>
              </div>
              <div className="flex items-center justify-between py-3 border-b-2 border-gray-100">
                <span className="text-gray-600 font-medium">Experience:</span>
                <span className="font-bold text-blue-600">
                  {user?.experience} years
                </span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-gray-600 font-medium">Fee:</span>
                <span className="font-bold text-green-600 text-lg">
                  ₹{user?.consultationFee}
                </span>
              </div>
            </div>
          </div>

          {/* Account Status */}
          <div className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl p-6 border border-white/20 animate-fade-in-up" style={{animationDelay: '0.1s'}}>
            <h3 className="text-lg font-bold bg-gradient-to-r from-blue-600 to-teal-600 bg-clip-text text-transparent mb-4 flex items-center">
              <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Account Status
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-3 border-b-2 border-gray-100">
                <span className="text-gray-600 font-medium">Verification:</span>
                <span className={`font-bold px-3 py-1 rounded-lg text-sm ${user?.isApproved ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>
                  {user?.isApproved ? '✓ Verified' : '⏳ Pending'}
                </span>
              </div>
              <div className="flex items-center justify-between py-3 border-b-2 border-gray-100">
                <span className="text-gray-600 font-medium">Status:</span>
                <span className={`font-bold px-3 py-1 rounded-lg text-sm ${user?.isActive ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                  {user?.isActive ? '✓ Active' : '✕ Inactive'}
                </span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-gray-600 font-medium">Rating:</span>
                <span className="font-bold text-yellow-600 text-lg">
                  ⭐ {user?.rating?.toFixed(1) || '0.0'}
                </span>
              </div>
            </div>
          </div>

          {/* Contact Info */}
          <div className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl p-6 border border-white/20 animate-fade-in-up" style={{animationDelay: '0.2s'}}>
            <h3 className="text-lg font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-4 flex items-center">
              <svg className="w-5 h-5 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Contact Information
            </h3>
            <div className="space-y-3">
              <div className="py-3 border-b-2 border-gray-100">
                <span className="text-gray-600 text-sm font-medium">✉️ Email:</span>
                <p className="font-bold text-gray-800 text-sm break-words mt-1">
                  {user?.email}
                </p>
              </div>
              <div className="py-3 border-b-2 border-gray-100">
                <span className="text-gray-600 text-sm font-medium">📞 Phone:</span>
                <p className="font-bold text-gray-800 mt-1">
                  {user?.phone}
                </p>
              </div>
              <div className="py-3">
                <span className="text-gray-600 text-sm font-medium">📋 License:</span>
                <p className="font-bold text-gray-800 text-sm mt-1">
                  {user?.licenseNumber}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;

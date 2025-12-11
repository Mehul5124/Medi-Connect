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
    dateOfBirth: '',
    gender: '',
    bloodGroup: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    emergencyContact: '',
    emergencyContactName: ''
  });

  // Load profile data on component mount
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
          dateOfBirth: userData.dateOfBirth ? new Date(userData.dateOfBirth).toISOString().split('T')[0] : '',
          gender: userData.gender || '',
          bloodGroup: userData.bloodGroup || '',
          address: userData.address || '',
          city: userData.city || '',
          state: userData.state || '',
          pincode: userData.pincode || '',
          emergencyContact: userData.emergencyContact || '',
          emergencyContactName: userData.emergencyContactName || ''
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
      console.log('Submitting profile data:', formData);
      const response = await api.put('/users/profile', formData);
      console.log('Response:', response.data);
      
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
          dateOfBirth: updatedUser.dateOfBirth ? new Date(updatedUser.dateOfBirth).toISOString().split('T')[0] : '',
          gender: updatedUser.gender || '',
          bloodGroup: updatedUser.bloodGroup || '',
          address: updatedUser.address || '',
          city: updatedUser.city || '',
          state: updatedUser.state || '',
          pincode: updatedUser.pincode || '',
          emergencyContact: updatedUser.emergencyContact || '',
          emergencyContactName: updatedUser.emergencyContactName || ''
        });
        
        toast.success('Profile updated successfully!');
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Full error object:', error);
      console.error('Error response:', error.response);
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
      dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth).toISOString().split('T')[0] : '',
      gender: user.gender || '',
      bloodGroup: user.bloodGroup || '',
      address: user.address || '',
      city: user.city || '',
      state: user.state || '',
      pincode: user.pincode || '',
      emergencyContact: user.emergencyContact || '',
      emergencyContactName: user.emergencyContactName || ''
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

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="mb-6 animate-fade-in-down">
          <button
            onClick={() => navigate('/patient/dashboard')}
            className="group flex items-center text-blue-600 hover:text-blue-700 mb-4 transition-all duration-300"
          >
            <svg className="w-5 h-5 mr-2 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Dashboard
          </button>
        </div>

        {/* Header */}
        <div className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl p-8 mb-6 border border-white/20 animate-fade-in-down">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center text-white text-4xl font-bold mr-6 shadow-lg">
                {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                  {user?.firstName} {user?.lastName}
                </h1>
                <p className="text-lg font-bold text-purple-600 mb-2">👤 Patient</p>
                <p className="text-sm text-gray-600 font-medium">
                  📅 Member since {new Date(user?.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsEditing(!isEditing)}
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
        <form onSubmit={handleSubmit} className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl p-8 border border-white/20 animate-fade-in-up">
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

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Date of Birth
              </label>
              <input
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth}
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
                Gender
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full px-5 py-3 border-2 rounded-xl font-medium transition-all duration-300 ${
                  !isEditing 
                    ? 'backdrop-blur-sm bg-gray-50/80 text-gray-700 border-gray-200 cursor-not-allowed' 
                    : 'bg-white/80 border-blue-200 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-blue-300'
                }`}
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Blood Group
              </label>
              <select
                name="bloodGroup"
                value={formData.bloodGroup}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full px-5 py-3 border-2 rounded-xl font-medium transition-all duration-300 ${
                  !isEditing 
                    ? 'backdrop-blur-sm bg-gray-50/80 text-gray-700 border-gray-200 cursor-not-allowed' 
                    : 'bg-white/80 border-blue-200 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-blue-300'
                }`}
              >
                <option value="">Select Blood Group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>
          </div>

          {/* Address Info */}
          <div className="flex items-center mb-6 mt-8">
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-teal-500 rounded-xl flex items-center justify-center mr-4">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
              📍 Address Information
            </h3>
          </div>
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
                placeholder="Street address, apartment, suite, etc."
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

          {/* Emergency Contact */}
          <div className="flex items-center mb-6 mt-8">
            <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-500 rounded-xl flex items-center justify-center mr-4">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent">
              🚨 Emergency Contact
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Contact Name
              </label>
              <input
                type="text"
                name="emergencyContactName"
                value={formData.emergencyContactName}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full px-5 py-3 border-2 rounded-xl font-medium transition-all duration-300 ${
                  !isEditing 
                    ? 'backdrop-blur-sm bg-gray-50/80 text-gray-700 border-gray-200 cursor-not-allowed' 
                    : 'bg-white/80 border-blue-200 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-blue-300'
                }`}
                placeholder="Emergency contact person name"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Contact Phone
              </label>
              <input
                type="tel"
                name="emergencyContact"
                value={formData.emergencyContact}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full px-5 py-3 border-2 rounded-xl font-medium transition-all duration-300 ${
                  !isEditing 
                    ? 'backdrop-blur-sm bg-gray-50/80 text-gray-700 border-gray-200 cursor-not-allowed' 
                    : 'bg-white/80 border-blue-200 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-blue-300'
                }`}
                placeholder="Emergency contact phone number"
              />
            </div>
          </div>

          {/* Action Buttons */}
          {isEditing && (
            <div className="flex items-center justify-end space-x-4 mt-8 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={handleCancel}
                className="px-8 py-3 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white rounded-xl font-bold transform hover:scale-105 transition-all duration-300 shadow-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white rounded-xl font-bold transform hover:scale-105 transition-all duration-300 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {loading ? 'Saving...' : '💾 Save Changes'}
              </button>
            </div>
          )}
        </form>

        {/* Additional Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 animate-fade-in-up">
          {/* Medical Info Summary */}
          <div className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl p-8 border border-white/20 hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02]">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-500 rounded-xl flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent">
                🩺 Medical Summary
              </h3>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-gray-200">
                <span className="text-gray-600 font-medium">Blood Group:</span>
                <span className="px-4 py-2 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-lg font-bold shadow-md">
                  {user?.bloodGroup || 'Not specified'}
                </span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-gray-200">
                <span className="text-gray-600 font-medium">Gender:</span>
                <span className="font-bold text-gray-800 text-lg">
                  {user?.gender ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1) : 'Not specified'}
                </span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-gray-600 font-medium">Age:</span>
                <span className="font-bold text-gray-800 text-lg">
                  {user?.dateOfBirth 
                    ? `${Math.floor((new Date() - new Date(user.dateOfBirth)) / 31557600000)} years`
                    : 'Not specified'}
                </span>
              </div>
            </div>
          </div>

          {/* Account Info */}
          <div className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl p-8 border border-white/20 hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02]">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                👤 Account Information
              </h3>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-gray-200">
                <span className="text-gray-600 font-medium">Account Type:</span>
                <span className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-bold shadow-md">
                  Patient
                </span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-gray-200">
                <span className="text-gray-600 font-medium">Email:</span>
                <span className="font-bold text-gray-800 text-sm break-all">
                  {user?.email}
                </span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-gray-600 font-medium">Phone:</span>
                <span className="font-bold text-gray-800 text-lg">
                  {user?.phone || 'Not specified'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;

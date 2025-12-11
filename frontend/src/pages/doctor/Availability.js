import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { toast } from 'react-toastify';

const Availability = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('working-hours'); // 'working-hours' or 'unavailable-dates'

  // Working Hours State
  const [workingHours, setWorkingHours] = useState({
    monday: { enabled: true, startTime: '09:00', endTime: '17:00' },
    tuesday: { enabled: true, startTime: '09:00', endTime: '17:00' },
    wednesday: { enabled: true, startTime: '09:00', endTime: '17:00' },
    thursday: { enabled: true, startTime: '09:00', endTime: '17:00' },
    friday: { enabled: true, startTime: '09:00', endTime: '17:00' },
    saturday: { enabled: false, startTime: '09:00', endTime: '13:00' },
    sunday: { enabled: false, startTime: '09:00', endTime: '13:00' }
  });

  // Unavailable Dates State
  const [unavailableDates, setUnavailableDates] = useState([]);
  const [newUnavailableDate, setNewUnavailableDate] = useState({
    startDate: '',
    endDate: '',
    reason: ''
  });

  const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

  useEffect(() => {
    fetchAvailability();
  }, []);

  const fetchAvailability = async () => {
    try {
      setLoading(true);
      const response = await api.get('/doctor/availability');
      if (response.data.workingHours) {
        setWorkingHours(response.data.workingHours);
      }
      if (response.data.unavailableDates) {
        setUnavailableDates(response.data.unavailableDates);
      }
    } catch (error) {
      console.error('Error fetching availability:', error);
      // Don't show error on first load if no availability set yet
      if (error.response?.status !== 404) {
        toast.error('Failed to load availability settings');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleWorkingHoursChange = (day, field, value) => {
    setWorkingHours(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: value
      }
    }));
  };

  const saveWorkingHours = async () => {
    try {
      await api.post('/doctor/availability/working-hours', { workingHours });
      toast.success('Working hours updated successfully!');
    } catch (error) {
      console.error('Error saving working hours:', error);
      toast.error('Failed to update working hours');
    }
  };

  const addUnavailableDate = async () => {
    if (!newUnavailableDate.startDate || !newUnavailableDate.endDate) {
      toast.error('Please select start and end dates');
      return;
    }

    try {
      console.log('Sending data:', newUnavailableDate);
      const response = await api.post('/doctor/availability/unavailable-dates', newUnavailableDate);
      console.log('Response:', response.data);
      setUnavailableDates([...unavailableDates, response.data]);
      setNewUnavailableDate({ startDate: '', endDate: '', reason: '' });
      toast.success('Unavailable dates added successfully!');
    } catch (error) {
      console.error('Full error:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      const errorMessage = error.response?.data?.message || 'Failed to add unavailable dates';
      toast.error(errorMessage);
    }
  };

  const deleteUnavailableDate = async (id) => {
    try {
      await api.delete(`/doctor/availability/unavailable-dates/${id}`);
      setUnavailableDates(unavailableDates.filter(date => date._id !== id));
      toast.success('Unavailable date removed successfully!');
    } catch (error) {
      console.error('Error deleting unavailable date:', error);
      toast.error('Failed to remove unavailable date');
    }
  };

  const formatDateRange = (startDate, endDate) => {
    const start = new Date(startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const end = new Date(endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    return start === end ? start : `${start} - ${end}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-12 h-12 border-4 border-indigo-100 border-t-indigo-400 rounded-full animate-ping"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 relative">
      {/* Animated Background Blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          25% {
            transform: translate(20px, -50px) scale(1.1);
          }
          50% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          75% {
            transform: translate(50px, 50px) scale(1.05);
          }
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
        @keyframes slideInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slide-in-up {
          animation: slideInUp 0.6s ease-out forwards;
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
      `}</style>



      {/* Main Content */}
      <div className="relative min-h-screen p-4 md:p-6 lg:p-8">
        {/* Back to Dashboard Button & Header */}
        <div className="mb-8 animate-fade-in-down">
          <button
            onClick={() => navigate('/doctor/dashboard')}
            className="group flex items-center text-blue-600 hover:text-blue-700 mb-4 transition-all duration-300"
          >
            <svg className="w-5 h-5 mr-2 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Dashboard
          </button>
          
          <div className="backdrop-blur-lg bg-white/80 rounded-2xl shadow-xl p-8 border border-white/20">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-teal-500 to-blue-500 rounded-xl shadow-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-600 to-blue-600 bg-clip-text text-transparent">
                  Availability Management
                </h1>
                <p className="text-gray-600 mt-1">Manage your working hours and unavailable dates</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl p-2 mb-6 inline-flex gap-2 animate-slide-in-up" style={{animationDelay: '0.1s'}}>
          <button
            onClick={() => setActiveTab('working-hours')}
            className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
              activeTab === 'working-hours'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Working Hours
          </button>
          <button
            onClick={() => setActiveTab('unavailable-dates')}
            className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
              activeTab === 'unavailable-dates'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Unavailable Dates
          </button>
        </div>

        {/* Working Hours Tab */}
        {activeTab === 'working-hours' && (
          <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-2xl p-6 md:p-8 border border-white/20 animate-slide-in-up" style={{animationDelay: '0.2s'}}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Set Your Working Hours</h2>
              <button
                onClick={saveWorkingHours}
                className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all duration-300"
              >
                Save Changes
              </button>
            </div>

            <div className="space-y-4">
              {daysOfWeek.map((day) => (
                <div key={day} className="group bg-gradient-to-br from-white to-gray-50 rounded-2xl p-5 border-2 border-gray-200 hover:border-blue-400 transition-all duration-300">
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    <div className="flex items-center space-x-3 md:w-48">
                      <input
                        type="checkbox"
                        checked={workingHours[day].enabled}
                        onChange={(e) => handleWorkingHoursChange(day, 'enabled', e.target.checked)}
                        className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                      />
                      <label className="text-lg font-semibold text-gray-900 capitalize">{day}</label>
                    </div>

                    <div className={`flex-1 flex items-center gap-4 ${!workingHours[day].enabled && 'opacity-50'}`}>
                      <div className="flex items-center gap-2 flex-1">
                        <label className="text-sm text-gray-600 font-medium">Start:</label>
                        <input
                          type="time"
                          value={workingHours[day].startTime}
                          onChange={(e) => handleWorkingHoursChange(day, 'startTime', e.target.value)}
                          disabled={!workingHours[day].enabled}
                          className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                        />
                      </div>

                      <div className="flex items-center gap-2 flex-1">
                        <label className="text-sm text-gray-600 font-medium">End:</label>
                        <input
                          type="time"
                          value={workingHours[day].endTime}
                          onChange={(e) => handleWorkingHoursChange(day, 'endTime', e.target.value)}
                          disabled={!workingHours[day].enabled}
                          className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Unavailable Dates Tab */}
        {activeTab === 'unavailable-dates' && (
          <div className="space-y-6">
            {/* Add New Unavailable Date */}
            <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-2xl p-6 md:p-8 border border-white/20 animate-slide-in-up" style={{animationDelay: '0.2s'}}>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Add Unavailable Dates</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                  <input
                    type="date"
                    value={newUnavailableDate.startDate}
                    onChange={(e) => setNewUnavailableDate({ ...newUnavailableDate, startDate: e.target.value })}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                  <input
                    type="date"
                    value={newUnavailableDate.endDate}
                    onChange={(e) => setNewUnavailableDate({ ...newUnavailableDate, endDate: e.target.value })}
                    min={newUnavailableDate.startDate || new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Reason (Optional)</label>
                <input
                  type="text"
                  value={newUnavailableDate.reason}
                  onChange={(e) => setNewUnavailableDate({ ...newUnavailableDate, reason: e.target.value })}
                  placeholder="e.g., Vacation, Conference, Personal Leave"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <button
                onClick={addUnavailableDate}
                className="w-full md:w-auto px-8 py-3 bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Unavailable Period
              </button>
            </div>

            {/* List of Unavailable Dates */}
            <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-2xl p-6 md:p-8 border border-white/20 animate-slide-in-up" style={{animationDelay: '0.3s'}}>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Unavailable Dates</h2>
              {unavailableDates.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center mx-auto mb-4">
                    <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <p className="text-gray-600 text-lg">No unavailable dates set</p>
                  <p className="text-gray-400 text-sm mt-2">You're available for all dates!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {unavailableDates.map((date) => (
                    <div key={date._id} className="group bg-gradient-to-br from-red-50 to-pink-50 rounded-2xl p-5 border-2 border-red-200 hover:border-red-400 hover:shadow-xl transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-pink-600 rounded-xl flex items-center justify-center">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-lg font-bold text-gray-900">{formatDateRange(date.startDate, date.endDate)}</p>
                            {date.reason && <p className="text-sm text-gray-600 mt-1">{date.reason}</p>}
                          </div>
                        </div>
                        <button
                          onClick={() => deleteUnavailableDate(date._id)}
                          className="p-3 bg-red-600 hover:bg-red-700 text-white rounded-xl transition-all duration-300 hover:scale-110"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Availability;

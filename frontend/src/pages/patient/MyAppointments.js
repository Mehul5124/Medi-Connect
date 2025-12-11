// My Appointments Page (Patient View)
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { useVideoCall } from '../../context/VideoCallContext';

export default function MyAppointments() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { initiateCall } = useVideoCall();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, upcoming, past
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [editData, setEditData] = useState({ appointmentDate: '', appointmentTime: '' });

  useEffect(() => {
    fetchAppointments();
  }, [filter]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const params = filter === 'upcoming' ? '?upcoming=true' : '';
      const response = await api.get(`/appointments/my-appointments${params}`);
      
      let filteredData = response.data.data;
      if (filter === 'past') {
        filteredData = filteredData.filter(apt => 
          apt.status === 'completed' || apt.status === 'cancelled' || apt.status === 'rejected'
        );
      }
      
      setAppointments(filteredData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      toast.error('Failed to load appointments');
      setLoading(false);
    }
  };

  const handleCancelAppointment = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;

    try {
      await api.patch(`/appointments/${id}/cancel`, { 
        reason: 'Cancelled by patient' 
      });
      toast.success('Appointment cancelled');
      fetchAppointments();
    } catch (error) {
      console.error('Error cancelling appointment:', error);
      toast.error(error.response?.data?.message || 'Failed to cancel appointment');
    }
  };

  const handleEditAppointment = (appointment) => {
    setEditingAppointment(appointment);
    setEditData({
      appointmentDate: new Date(appointment.appointmentDate).toISOString().split('T')[0],
      appointmentTime: appointment.appointmentTime
    });
    setShowEditModal(true);
  };

  const handleUpdateAppointment = async (e) => {
    e.preventDefault();
    
    if (!editData.appointmentDate || !editData.appointmentTime) {
      toast.error('Please select both date and time');
      return;
    }

    try {
      const response = await api.patch(`/appointments/${editingAppointment._id}`, {
        appointmentDate: editData.appointmentDate,
        appointmentTime: editData.appointmentTime
      });
      
      // Show appropriate message based on status change
      if (response.data.statusChanged) {
        toast.info('⏳ Appointment rescheduled! Status changed to Pending - awaiting doctor approval.');
      } else {
        toast.success('✓ Appointment updated successfully!');
      }
      
      setShowEditModal(false);
      setEditingAppointment(null);
      fetchAppointments();
    } catch (error) {
      console.error('Error updating appointment:', error);
      toast.error(error.response?.data?.message || 'Failed to update appointment');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      accepted: 'bg-green-100 text-green-800',
      completed: 'bg-blue-100 text-blue-800',
      cancelled: 'bg-gray-100 text-gray-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const handleJoinVideoCall = async (appointment) => {
    try {
      // Create/get video call session
      const response = await api.post('/video-calls/create', {
        appointmentId: appointment._id
      });

      const { receiver, channelName } = response.data.data;

      // Navigate to video call page
      navigate(`/video-call/${appointment._id}`);

    } catch (error) {
      console.error('Error joining video call:', error);
      toast.error('Failed to join video call');
    }
  };

  const getStatusIcon = (status) => {
    if (status === 'accepted') return '✓';
    if (status === 'completed') return '✓✓';
    if (status === 'cancelled' || status === 'rejected') return '✕';
    return '●';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <div className="text-xl font-bold text-gray-800">Loading appointments...</div>
        </div>
      </div>
    );
  }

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
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in {
          animation: fadeIn 0.3s ease-out forwards;
        }
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-scale-in {
          animation: scaleIn 0.3s ease-out forwards;
        }
      `}</style>

      {/* Animated Background */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-32 left-1/2 w-96 h-96 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <div className="mb-8 animate-fade-in-down">
          <button
            onClick={() => navigate('/patient/dashboard')}
            className="group flex items-center text-blue-600 hover:text-blue-700 mb-4 transition-all duration-300"
          >
            <svg className="w-5 h-5 mr-2 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Dashboard
          </button>
          <div className="backdrop-blur-lg bg-white/80 rounded-2xl shadow-xl p-8 border border-white/20">
            <div className="flex items-center gap-4">
              <div className="p-4 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">My Appointments</h1>
                <p className="text-gray-600 font-medium">📋 Manage your appointments with doctors</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl p-3 mb-6 flex gap-3 border border-white/20 animate-fade-in-up">
          <button
            onClick={() => setFilter('all')}
            className={`flex-1 py-3 px-4 rounded-xl font-bold transition-all duration-300 transform hover:scale-105 ${
              filter === 'all' 
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg' 
                : 'text-gray-600 hover:bg-white/50'
            }`}
          >
            📅 All Appointments
          </button>
          <button
            onClick={() => setFilter('upcoming')}
            className={`flex-1 py-3 px-4 rounded-xl font-bold transition-all duration-300 transform hover:scale-105 ${
              filter === 'upcoming' 
                ? 'bg-gradient-to-r from-green-600 to-teal-600 text-white shadow-lg' 
                : 'text-gray-600 hover:bg-white/50'
            }`}
          >
            ⏰ Upcoming
          </button>
          <button
            onClick={() => setFilter('past')}
            className={`flex-1 py-3 px-4 rounded-xl font-bold transition-all duration-300 transform hover:scale-105 ${
              filter === 'past' 
                ? 'bg-gradient-to-r from-gray-600 to-gray-700 text-white shadow-lg' 
                : 'text-gray-600 hover:bg-white/50'
            }`}
          >
            ✓ Completed/Cancelled
          </button>
        </div>

        {/* Appointments List */}
        {appointments.length === 0 ? (
          <div className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl p-12 text-center border border-white/20 animate-fade-in-up">
            <div className="inline-block p-6 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full mb-4">
              <svg className="w-20 h-20 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No Appointments Found</h3>
            <p className="text-gray-600">You don't have any appointments yet.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {appointments.map((appointment) => (
              <div key={appointment._id} className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 p-6 border border-white/20 transform hover:scale-[1.01] animate-fade-in-up">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    {/* Doctor Info */}
                    <div className="flex items-center mb-6">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center text-white text-2xl font-bold mr-4 shadow-lg">
                        {appointment.doctor?.firstName?.charAt(0) || 'D'}
                      </div>
                      <div>
                        <h3 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                          Dr. {appointment.doctor?.firstName} {appointment.doctor?.lastName}
                        </h3>
                        <p className="text-gray-600">{appointment.doctor?.specialization}</p>
                      </div>
                    </div>

                    {/* Appointment Details */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div className="flex items-center text-gray-600">
                        <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <div>
                          <p className="text-xs text-gray-500">Date</p>
                          <p className="font-semibold">
                            {new Date(appointment.appointmentDate).toLocaleDateString('en-US', {
                              weekday: 'short',
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center text-gray-600">
                        <svg className="w-5 h-5 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div>
                          <p className="text-xs text-gray-500">Time</p>
                          <p className="font-semibold">{appointment.appointmentTime}</p>
                        </div>
                      </div>

                      <div className="flex items-center text-gray-600">
                        <svg className="w-5 h-5 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div>
                          <p className="text-xs text-gray-500">Fee</p>
                          <p className="font-semibold">₹{appointment.doctor?.consultationFee}</p>
                        </div>
                      </div>
                    </div>

                    {/* Reason */}
                    {appointment.reason && (
                      <div className="mb-4">
                        <p className="text-sm text-gray-500">Reason for visit:</p>
                        <p className="text-gray-800">{appointment.reason}</p>
                      </div>
                    )}

                    {/* Cancellation/Rejection Reason */}
                    {(appointment.status === 'cancelled' || appointment.status === 'rejected') && appointment.cancelReason && (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                        <p className="text-sm text-red-800">
                          <span className="font-semibold">
                            {appointment.status === 'rejected' ? 'Rejection Reason:' : 'Cancellation Reason:'}
                          </span> {appointment.cancelReason}
                        </p>
                        {appointment.status === 'rejected' && (
                          <p className="text-xs text-red-600 mt-1">
                            This appointment was rejected by the doctor.
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Status & Actions */}
                  <div className="ml-6 flex flex-col items-end gap-2">
                    <span className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(appointment.status)} mb-2`}>
                      {getStatusIcon(appointment.status)} {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                    </span>

                    {/* Video Call button - show only for accepted appointments */}
                    {appointment.status === 'accepted' && (
                      <button
                        onClick={() => handleJoinVideoCall(appointment)}
                        className="px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-xl font-bold flex items-center transform hover:scale-105 transition-all duration-300 shadow-lg"
                      >
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                        Join Video Call
                      </button>
                    )}

                    {/* Edit button - show for pending and accepted */}
                    {(appointment.status === 'pending' || appointment.status === 'accepted') && (
                      <button
                        onClick={() => handleEditAppointment(appointment)}
                        className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white rounded-xl font-bold flex items-center transform hover:scale-105 transition-all duration-300 shadow-lg"
                      >
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Edit
                      </button>
                    )}

                    {/* Cancel button - show for pending and accepted */}
                    {(appointment.status === 'pending' || appointment.status === 'accepted') && (
                      <button
                        onClick={() => handleCancelAppointment(appointment._id)}
                        className="px-6 py-2 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white rounded-xl font-bold flex items-center transform hover:scale-105 transition-all duration-300 shadow-lg"
                      >
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Appointment Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="backdrop-blur-xl bg-white/95 rounded-2xl max-w-md w-full p-8 shadow-2xl border border-white/20 animate-scale-in">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center mr-3">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Edit Appointment
                </h3>
              </div>
              <button 
                onClick={() => setShowEditModal(false)} 
                className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition-all"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Warning for accepted appointments */}
            {editingAppointment?.status === 'accepted' && (
              <div className="backdrop-blur-sm bg-yellow-50/90 border-l-4 border-yellow-400 rounded-lg p-4 mb-6">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-6 w-6 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-yellow-800 font-medium">
                      ⚠️ <strong>Important:</strong> Rescheduling an accepted appointment will change its status back to <strong>Pending</strong>. The doctor will need to review and accept the new time.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleUpdateAppointment}>
              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  📅 Appointment Date
                </label>
                <input
                  type="date"
                  value={editData.appointmentDate}
                  onChange={(e) => setEditData({ ...editData, appointmentDate: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-5 py-3 border-2 border-blue-200 bg-white/80 rounded-xl font-medium focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-blue-300 transition-all duration-300"
                  required
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  ⏰ Time Slot
                </label>
                <select
                  value={editData.appointmentTime}
                  onChange={(e) => setEditData({ ...editData, appointmentTime: e.target.value })}
                  className="w-full px-5 py-3 border-2 border-blue-200 bg-white/80 rounded-xl font-medium focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-blue-300 transition-all duration-300"
                  required
                >
                  <option value="">Select Time</option>
                  <option value="09:00 AM">09:00 AM</option>
                  <option value="10:00 AM">10:00 AM</option>
                  <option value="11:00 AM">11:00 AM</option>
                  <option value="12:00 PM">12:00 PM</option>
                  <option value="02:00 PM">02:00 PM</option>
                  <option value="03:00 PM">03:00 PM</option>
                  <option value="04:00 PM">04:00 PM</option>
                  <option value="05:00 PM">05:00 PM</option>
                  <option value="06:00 PM">06:00 PM</option>
                </select>
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white rounded-xl font-bold transform hover:scale-105 transition-all duration-300 shadow-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white rounded-xl font-bold transform hover:scale-105 transition-all duration-300 shadow-lg"
                >
                  💾 Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

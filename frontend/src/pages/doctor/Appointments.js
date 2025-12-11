// Doctor Appointments Page
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { useVideoCall } from '../../context/VideoCallContext';

export default function Appointments() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { initiateCall } = useVideoCall();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectingAppointmentId, setRejectingAppointmentId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    fetchAppointments();
  }, [filter]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const params = filter === 'upcoming' ? '?upcoming=true' : filter !== 'all' ? `?status=${filter}` : '';
      const response = await api.get(`/appointments/my-appointments${params}`);
      setAppointments(response.data.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      toast.error('Failed to load appointments');
      setLoading(false);
    }
  };

  const handleAccept = async (id) => {
    try {
      await api.patch(`/appointments/${id}/accept`);
      toast.success('Appointment confirmed! ✓');
      fetchAppointments();
    } catch (error) {
      console.error('Error accepting appointment:', error);
      toast.error(error.response?.data?.message || 'Failed to accept appointment');
    }
  };

  const handleReject = async (id) => {
    setRejectingAppointmentId(id);
    setShowRejectModal(true);
  };

  const confirmReject = async () => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }

    try {
      await api.patch(`/appointments/${rejectingAppointmentId}/reject`, { reason: rejectionReason });
      toast.success('Appointment rejected');
      setShowRejectModal(false);
      setRejectionReason('');
      setRejectingAppointmentId(null);
      fetchAppointments();
    } catch (error) {
      console.error('Error rejecting appointment:', error);
      toast.error(error.response?.data?.message || 'Failed to reject appointment');
    }
  };

  const cancelReject = () => {
    setShowRejectModal(false);
    setRejectionReason('');
    setRejectingAppointmentId(null);
  };

  const handleComplete = async (id) => {
    if (!window.confirm('Mark this appointment as completed?')) return;

    try {
      await api.patch(`/appointments/${id}/complete`);
      toast.success('Appointment marked as completed! ✓');
      fetchAppointments();
    } catch (error) {
      console.error('Error completing appointment:', error);
      toast.error(error.response?.data?.message || 'Failed to complete appointment');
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

  const handleStartVideoCall = async (appointment) => {
    try {
      // Create/get video call session
      const response = await api.post('/video-calls/create', {
        appointmentId: appointment._id
      });

      const { receiver, channelName } = response.data.data;

      // Emit socket event to notify patient
      initiateCall({
        callerId: user._id,
        callerName: user.name,
        callerRole: 'doctor',
        receiverId: receiver._id,
        appointmentId: appointment._id,
        channelName
      });

      // Navigate to video call page
      navigate(`/video-call/${appointment._id}`);
      toast.success('Video call initiated!');

    } catch (error) {
      console.error('Error starting video call:', error);
      toast.error('Failed to start video call');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl">Loading appointments...</div>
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
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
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

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Back to Dashboard & Header */}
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
              <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl shadow-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  My Appointments
                </h1>
                <p className="text-gray-600 mt-1">Manage your patient appointments</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl p-2 mb-6 border border-white/20 animate-fade-in-up flex gap-2 overflow-x-auto">
          <button
            onClick={() => setFilter('all')}
            className={`py-3 px-6 rounded-xl font-semibold transition-all duration-300 whitespace-nowrap ${
              filter === 'all' 
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg transform scale-105' 
                : 'text-gray-600 hover:bg-white/50'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`py-3 px-6 rounded-xl font-semibold transition-all duration-300 whitespace-nowrap ${
              filter === 'pending' 
                ? 'bg-gradient-to-r from-yellow-600 to-orange-600 text-white shadow-lg transform scale-105' 
                : 'text-gray-600 hover:bg-white/50'
            }`}
          >
            ⏳ Pending
          </button>
          <button
            onClick={() => setFilter('accepted')}
            className={`py-3 px-6 rounded-xl font-semibold transition-all duration-300 whitespace-nowrap ${
              filter === 'accepted' 
                ? 'bg-gradient-to-r from-green-600 to-teal-600 text-white shadow-lg transform scale-105' 
                : 'text-gray-600 hover:bg-white/50'
            }`}
          >
            ✓ Accepted
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`py-3 px-6 rounded-xl font-semibold transition-all duration-300 whitespace-nowrap ${
              filter === 'completed' 
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg transform scale-105' 
                : 'text-gray-600 hover:bg-white/50'
            }`}
          >
            ✓ Completed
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
            <p className="text-gray-600">You don't have any appointments matching this filter.</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {appointments.map((appointment) => (
              <div key={appointment._id} className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 p-6 border border-white/20 transform hover:scale-[1.01] animate-fade-in-up">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    {/* Patient Info */}
                    <div className="flex items-center mb-6">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center text-white text-2xl font-bold mr-4 shadow-lg">
                        {appointment.patient?.firstName?.charAt(0) || 'P'}
                      </div>
                      <div>
                        <h3 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                          {appointment.patient?.firstName} {appointment.patient?.lastName}
                        </h3>
                        <p className="text-gray-600 text-sm">✉️ {appointment.patient?.email}</p>
                        {appointment.patient?.phone && (
                          <p className="text-gray-600 text-sm">📞 {appointment.patient.phone}</p>
                        )}
                      </div>
                    </div>

                    {/* Appointment Details Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                      <div className="backdrop-blur-sm bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200/50">
                        <div className="flex items-center">
                          <div className="p-2 bg-blue-500 rounded-lg mr-3">
                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-xs text-blue-600 font-medium">Date</p>
                            <p className="font-bold text-gray-800">
                              {new Date(appointment.appointmentDate).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric'
                              })}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="backdrop-blur-sm bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 border border-green-200/50">
                        <div className="flex items-center">
                          <div className="p-2 bg-green-500 rounded-lg mr-3">
                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-xs text-green-600 font-medium">Time</p>
                            <p className="font-bold text-gray-800">{appointment.appointmentTime}</p>
                          </div>
                        </div>
                      </div>

                      <div className="backdrop-blur-sm bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 border border-purple-200/50">
                        <div className="flex items-center">
                          <div className="p-2 bg-purple-500 rounded-lg mr-3">
                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-xs text-purple-600 font-medium">Reason</p>
                            <p className="font-bold text-gray-800 text-sm">{appointment.reason || 'General'}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-center">
                        <span className={`px-4 py-2 rounded-xl text-sm font-bold shadow-lg ${
                          appointment.status === 'pending' 
                            ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white' 
                            : appointment.status === 'accepted'
                            ? 'bg-gradient-to-r from-green-500 to-teal-500 text-white'
                            : 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white'
                        }`}>
                          {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                        </span>
                      </div>
                    </div>

                    {/* Symptoms */}
                    {appointment.symptoms && appointment.symptoms.length > 0 && (
                      <div className="backdrop-blur-sm bg-gradient-to-r from-pink-50 to-rose-100 border border-pink-200/50 rounded-xl p-4 mb-4">
                        <div className="flex items-start">
                          <div className="p-2 bg-pink-500 rounded-lg mr-3 mt-0.5">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-pink-800 mb-1">Symptoms:</p>
                            <p className="text-sm text-pink-700">{appointment.symptoms.join(', ')}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="ml-6 flex flex-col gap-3">
                    {appointment.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleAccept(appointment._id)}
                          className="bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white px-6 py-3 rounded-xl font-bold transition-all duration-300 flex items-center justify-center whitespace-nowrap shadow-lg hover:shadow-xl transform hover:scale-105"
                        >
                          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          Accept
                        </button>
                        <button
                          onClick={() => handleReject(appointment._id)}
                          className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white px-6 py-3 rounded-xl font-bold transition-all duration-300 flex items-center justify-center whitespace-nowrap shadow-lg hover:shadow-xl transform hover:scale-105"
                        >
                          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          Reject
                        </button>
                      </>
                    )}

                    {appointment.status === 'accepted' && (
                      <>
                        <button
                          onClick={() => handleStartVideoCall(appointment)}
                          className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white px-6 py-3 rounded-xl font-bold transition-all duration-300 flex items-center justify-center whitespace-nowrap shadow-lg hover:shadow-xl transform hover:scale-105"
                        >
                          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                          Start Video Call
                        </button>
                        <button
                          onClick={() => handleComplete(appointment._id)}
                          className="bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white px-6 py-3 rounded-xl font-bold transition-all duration-300 flex items-center justify-center whitespace-nowrap shadow-lg hover:shadow-xl transform hover:scale-105"
                        >
                          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Complete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Rejection Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="backdrop-blur-xl bg-white/95 rounded-2xl shadow-2xl max-w-md w-full p-8 border border-white/20 animate-scale-in">
            <div className="flex items-center mb-6">
              <div className="p-3 bg-gradient-to-br from-red-500 to-pink-500 rounded-xl mr-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent">Reject Appointment</h3>
            </div>
            <p className="text-gray-700 mb-6 font-medium">Please provide a reason for rejecting this appointment:</p>
            
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full px-5 py-4 backdrop-blur-sm bg-white/80 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-400 focus:border-red-400 transition-all duration-300 font-medium"
              rows="4"
              placeholder="e.g., Not available at this time, Emergency case, etc."
              autoFocus
            />
            
            <div className="flex items-center justify-end space-x-4 mt-8">
              <button
                onClick={cancelReject}
                className="px-6 py-3 backdrop-blur-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg"
              >
                Cancel
              </button>
              <button
                onClick={confirmReject}
                className="px-6 py-3 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white rounded-xl font-bold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                Reject Appointment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

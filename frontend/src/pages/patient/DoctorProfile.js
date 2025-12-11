// Doctor Profile & Booking Page
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import * as chatApi from '../../utils/chatApi';

export default function DoctorProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingData, setBookingData] = useState({
    appointmentDate: '',
    timeSlot: '',
    reason: '',
    symptoms: ''
  });
  const [bookingLoading, setBookingLoading] = useState(false);
  const [availability, setAvailability] = useState(null);
  const [availableTimeSlots, setAvailableTimeSlots] = useState([]);

  const allTimeSlots = [
    '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '12:00 PM', '12:30 PM', '01:00 PM', '01:30 PM', '02:00 PM', '02:30 PM',
    '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM', '06:00 PM'
  ];

  useEffect(() => {
    fetchDoctorProfile();
    fetchDoctorAvailability();
  }, [id]);

  useEffect(() => {
    if (bookingData.appointmentDate && availability) {
      calculateAvailableTimeSlots();
    }
  }, [bookingData.appointmentDate, availability]);

  const fetchDoctorProfile = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/users/doctors/${id}`);
      setDoctor(response.data.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching doctor profile:', error);
      toast.error('Failed to load doctor profile');
      setLoading(false);
    }
  };

  const fetchDoctorAvailability = async () => {
    try {
      const response = await api.get(`/doctor/${id}/availability`);
      setAvailability(response.data);
    } catch (error) {
      console.error('Error fetching availability:', error);
      // Set default availability if not found
      setAvailability({
        workingHours: {
          monday: { enabled: true, startTime: '09:00', endTime: '17:00' },
          tuesday: { enabled: true, startTime: '09:00', endTime: '17:00' },
          wednesday: { enabled: true, startTime: '09:00', endTime: '17:00' },
          thursday: { enabled: true, startTime: '09:00', endTime: '17:00' },
          friday: { enabled: true, startTime: '09:00', endTime: '17:00' },
          saturday: { enabled: false, startTime: '09:00', endTime: '13:00' },
          sunday: { enabled: false, startTime: '09:00', endTime: '13:00' }
        },
        unavailableDates: []
      });
    }
  };

  const convertTo24Hour = (time12h) => {
    const [time, modifier] = time12h.split(' ');
    let [hours, minutes] = time.split(':');
    if (hours === '12') {
      hours = '00';
    }
    if (modifier === 'PM') {
      hours = parseInt(hours, 10) + 12;
    }
    return `${hours}:${minutes}`;
  };

  const isDateUnavailable = (dateString) => {
    if (!availability || !availability.unavailableDates) return false;
    
    const selectedDate = new Date(dateString);
    selectedDate.setHours(0, 0, 0, 0);
    
    return availability.unavailableDates.some(unavailable => {
      const startDate = new Date(unavailable.startDate);
      const endDate = new Date(unavailable.endDate);
      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(0, 0, 0, 0);
      
      return selectedDate >= startDate && selectedDate <= endDate;
    });
  };

  const calculateAvailableTimeSlots = () => {
    if (!bookingData.appointmentDate || !availability) {
      setAvailableTimeSlots([]);
      return;
    }

    // Check if date is unavailable
    if (isDateUnavailable(bookingData.appointmentDate)) {
      setAvailableTimeSlots([]);
      return;
    }

    const selectedDate = new Date(bookingData.appointmentDate);
    const dayOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][selectedDate.getDay()];
    
    const daySchedule = availability.workingHours[dayOfWeek];
    
    // If day is not enabled, no slots available
    if (!daySchedule || !daySchedule.enabled) {
      setAvailableTimeSlots([]);
      return;
    }

    // Filter time slots based on working hours
    const available = allTimeSlots.filter(slot => {
      const slotTime24 = convertTo24Hour(slot);
      return slotTime24 >= daySchedule.startTime && slotTime24 <= daySchedule.endTime;
    });

    setAvailableTimeSlots(available);
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    
    if (!bookingData.appointmentDate || !bookingData.timeSlot) {
      toast.error('Please select date and time slot');
      return;
    }

    try {
      setBookingLoading(true);
      await api.post('/appointments', {
        doctorId: id,
        appointmentDate: bookingData.appointmentDate,
        timeSlot: bookingData.timeSlot,
        reason: bookingData.reason,
        symptoms: bookingData.symptoms.split(',').map(s => s.trim()).filter(s => s)
      });

      toast.success('Appointment requested successfully! 🎉');
      setShowBookingModal(false);
      setBookingData({ appointmentDate: '', timeSlot: '', reason: '', symptoms: '' });
      navigate('/patient/appointments');
      setBookingLoading(false);
    } catch (error) {
      console.error('Error booking appointment:', error);
      toast.error(error.response?.data?.message || 'Failed to book appointment');
      setBookingLoading(false);
    }
  };

  const handleStartChat = async () => {
    try {
      // Create or get existing chat room with this doctor
      const response = await chatApi.getOrCreateChatRoom(id);
      const roomId = response.chatRoom._id;
      
      // Navigate to chat page with room ID
      navigate(`/chat/${roomId}`);
    } catch (error) {
      console.error('Error starting chat:', error);
      if (error.response?.status === 403) {
        toast.error('You need to have an appointment with this doctor to start a chat');
      } else {
        toast.error('Failed to start chat. Please try again.');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl">Loading doctor profile...</div>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Doctor not found</div>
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
      `}</style>

      {/* Animated Background */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-32 left-1/2 w-96 h-96 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Back Button */}
        <button
          onClick={() => navigate('/patient/find-doctor')}
          className="mb-6 group flex items-center text-blue-600 hover:text-blue-700 transition-all duration-300 animate-fade-in-down"
        >
          <svg className="w-5 h-5 mr-2 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Search
        </button>

        {/* Doctor Header Card */}
        <div className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl overflow-hidden mb-6 border border-white/20 animate-fade-in-down">
          <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 p-8 text-white">
            <div className="flex items-start justify-between">
              <div className="flex items-center">
                <div className="w-24 h-24 bg-white rounded-2xl flex items-center justify-center text-blue-600 text-4xl font-bold shadow-xl">
                  {doctor.firstName?.charAt(0) || 'D'}
                </div>
                <div className="ml-6">
                  <h1 className="text-4xl font-bold mb-2">Dr. {doctor.firstName} {doctor.lastName}</h1>
                  <p className="text-xl text-white/90 mb-3">{doctor.specialization || 'General'}</p>
                  <div className="flex items-center">
                    <div className="flex items-center bg-yellow-400 text-gray-800 px-4 py-2 rounded-xl shadow-lg mr-3">
                      <span className="font-bold mr-1 text-lg">★</span>
                      <span className="font-bold text-lg">{doctor.rating || '0.0'}</span>
                    </div>
                    <span className="text-white/90 font-medium">({doctor.totalReviews || 0} reviews)</span>
                  </div>
                </div>
              </div>
              <div className="text-right backdrop-blur-sm bg-white/20 rounded-2xl px-6 py-4 border border-white/30">
                <p className="text-white/90 text-sm mb-1 font-medium">Consultation Fee</p>
                <p className="text-4xl font-bold">₹{doctor.consultationFee || 0}</p>
              </div>
            </div>
          </div>

          {/* Doctor Details */}
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="backdrop-blur-sm bg-blue-50/80 rounded-xl p-4 border-2 border-blue-200 hover:shadow-lg transition-all duration-300 transform hover:scale-105">
                <div className="flex items-center">
                  <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-3 rounded-xl mr-4 shadow-lg">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 font-medium">Qualification</p>
                    <p className="font-bold text-gray-800">{doctor.qualification || 'Not specified'}</p>
                  </div>
                </div>
              </div>

              <div className="backdrop-blur-sm bg-green-50/80 rounded-xl p-4 border-2 border-green-200 hover:shadow-lg transition-all duration-300 transform hover:scale-105">
                <div className="flex items-center">
                  <div className="bg-gradient-to-br from-green-500 to-green-600 p-3 rounded-xl mr-4 shadow-lg">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 font-medium">Experience</p>
                    <p className="font-bold text-gray-800">{doctor.experience || 0} years</p>
                  </div>
                </div>
              </div>

              <div className="backdrop-blur-sm bg-purple-50/80 rounded-xl p-4 border-2 border-purple-200 hover:shadow-lg transition-all duration-300 transform hover:scale-105">
                <div className="flex items-center">
                  <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-3 rounded-xl mr-4 shadow-lg">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 font-medium">License</p>
                    <p className="font-bold text-gray-800">{doctor.licenseNumber || 'Not provided'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bio */}
            {doctor.bio && (
              <div className="mb-8 backdrop-blur-sm bg-white/80 rounded-xl p-6 border border-gray-200">
                <h3 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">📝 About</h3>
                <p className="text-gray-700 leading-relaxed">{doctor.bio}</p>
              </div>
            )}

            {/* Availability Schedule */}
            {availability && (
              <div className="mb-6 backdrop-blur-lg bg-white/90 rounded-2xl p-6 border border-white/20 shadow-xl animate-fade-in-up">
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center mr-4">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    🕐 Working Hours
                  </h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {Object.entries(availability.workingHours).map(([day, schedule]) => (
                    <div key={day} className={`p-4 rounded-xl transform hover:scale-105 transition-all duration-300 ${schedule.enabled ? 'bg-gradient-to-br from-green-50 to-teal-50 border-2 border-green-300' : 'bg-gray-100 border-2 border-gray-300'}`}>
                      <p className="font-bold text-sm capitalize text-gray-800 mb-1">{day}</p>
                      <p className={`text-xs font-medium ${schedule.enabled ? 'text-green-700' : 'text-gray-500'}`}>
                        {schedule.enabled ? `${schedule.startTime} - ${schedule.endTime}` : 'Closed'}
                      </p>
                    </div>
                  ))}
                </div>
                {availability.unavailableDates && availability.unavailableDates.length > 0 && (
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <p className="text-sm font-bold text-gray-700 mb-3 flex items-center">
                      <svg className="w-5 h-5 mr-2 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                      Upcoming Unavailable Dates:
                    </p>
                    <div className="space-y-2">
                      {availability.unavailableDates.slice(0, 3).map((unavailable, index) => {
                        const start = new Date(unavailable.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                        const end = new Date(unavailable.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                        return (
                          <div key={index} className="text-sm bg-red-100 text-red-700 px-4 py-3 rounded-xl flex items-center font-medium border border-red-300">
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            {start} - {end} {unavailable.reason && `(${unavailable.reason})`}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col md:flex-row gap-4">
              {/* Book Appointment Button */}
              <button
                onClick={() => setShowBookingModal(true)}
                className="flex-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 text-white px-10 py-4 rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-xl flex items-center justify-center"
              >
                <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Book Appointment
              </button>

              {/* Start Chat Button */}
              <button
                onClick={handleStartChat}
                className="flex-1 bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white px-10 py-4 rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-xl flex items-center justify-center"
              >
                <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                Start Chat
              </button>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        {doctor.reviews && doctor.reviews.length > 0 && (
          <div className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl p-8 border border-white/20 animate-fade-in-up">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
                ⭐ Patient Reviews
              </h3>
            </div>
            <div className="space-y-6">
              {doctor.reviews.map((review) => (
                <div key={review._id} className="backdrop-blur-sm bg-white/80 rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all duration-300">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center text-white font-bold mr-4 shadow-lg text-lg">
                        {review.patientId?.name?.charAt(0) || 'P'}
                      </div>
                      <div>
                        <p className="font-bold text-gray-800 text-lg">{review.patientId?.name || 'Anonymous'}</p>
                        <div className="flex items-center text-yellow-500 text-lg">
                          {[...Array(5)].map((_, i) => (
                            <span key={i}>{i < review.rating ? '★' : '☆'}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-500 font-medium">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <p className="text-gray-700 ml-16 leading-relaxed">{review.comments}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="backdrop-blur-xl bg-white/95 rounded-2xl shadow-2xl max-w-md w-full p-8 max-h-[90vh] overflow-y-auto border border-white/20">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center mr-3">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Book Appointment</h3>
              </div>
              <button
                onClick={() => setShowBookingModal(false)}
                className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition-all"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleBookAppointment}>
              {/* Doctor Info */}
              <div className="backdrop-blur-sm bg-gradient-to-br from-blue-50/90 to-purple-50/90 p-5 rounded-xl mb-6 border border-blue-200">
                <p className="text-sm text-gray-600 font-medium mb-1">Booking with</p>
                <p className="text-xl font-bold text-gray-800">Dr. {doctor.firstName} {doctor.lastName}</p>
                <p className="text-sm text-gray-600 font-medium">{doctor.specialization || 'General'}</p>
                <p className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mt-2">₹{doctor.consultationFee || 0}</p>
              </div>

              {/* Date */}
              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  📅 Appointment Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={bookingData.appointmentDate}
                  onChange={(e) => setBookingData({ ...bookingData, appointmentDate: e.target.value, timeSlot: '' })}
                  className="w-full px-5 py-3 border-2 border-blue-200 bg-white/80 rounded-xl font-medium focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-blue-300 transition-all duration-300"
                />
                {bookingData.appointmentDate && isDateUnavailable(bookingData.appointmentDate) && (
                  <p className="mt-2 text-sm text-red-600 flex items-center">
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Doctor is unavailable on this date
                  </p>
                )}
                {bookingData.appointmentDate && !isDateUnavailable(bookingData.appointmentDate) && availableTimeSlots.length === 0 && (
                  <p className="mt-2 text-sm text-yellow-600 flex items-center">
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Doctor doesn't work on this day
                  </p>
                )}
              </div>

              {/* Time Slot */}
              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  ⏰ Time Slot <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={bookingData.timeSlot}
                  onChange={(e) => setBookingData({ ...bookingData, timeSlot: e.target.value })}
                  disabled={!bookingData.appointmentDate || availableTimeSlots.length === 0}
                  className="w-full px-5 py-3 border-2 border-blue-200 bg-white/80 rounded-xl font-medium focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-blue-300 transition-all duration-300 disabled:bg-gray-100 disabled:cursor-not-allowed disabled:border-gray-200"
                >
                  <option value="">
                    {!bookingData.appointmentDate 
                      ? 'Select date first' 
                      : availableTimeSlots.length === 0 
                        ? 'No available slots' 
                        : 'Select time slot'}
                  </option>
                  {availableTimeSlots.map((slot) => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
                {bookingData.appointmentDate && availableTimeSlots.length > 0 && (
                  <p className="mt-2 text-sm text-green-600 flex items-center">
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {availableTimeSlots.length} slots available
                  </p>
                )}
              </div>

              {/* Reason */}
              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  💬 Reason for Visit
                </label>
                <input
                  type="text"
                  placeholder="e.g., Regular checkup, Fever, etc."
                  value={bookingData.reason}
                  onChange={(e) => setBookingData({ ...bookingData, reason: e.target.value })}
                  className="w-full px-5 py-3 border-2 border-blue-200 bg-white/80 rounded-xl font-medium focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-blue-300 transition-all duration-300"
                />
              </div>

              {/* Symptoms */}
              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  🩺 Symptoms (comma separated)
                </label>
                <textarea
                  placeholder="e.g., Headache, Fever, Cough"
                  value={bookingData.symptoms}
                  onChange={(e) => setBookingData({ ...bookingData, symptoms: e.target.value })}
                  className="w-full px-5 py-3 border-2 border-blue-200 bg-white/80 rounded-xl font-medium focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-blue-300 transition-all duration-300 h-24 resize-none"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setShowBookingModal(false)}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white rounded-xl font-bold transform hover:scale-105 transition-all duration-300 shadow-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white rounded-xl font-bold transform hover:scale-105 transition-all duration-300 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {bookingLoading ? 'Booking...' : '📅 Confirm Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

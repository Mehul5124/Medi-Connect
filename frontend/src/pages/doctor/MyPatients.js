import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import * as chatApi from '../../utils/chatApi';

export default function MyPatients() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [autoSyncing, setAutoSyncing] = useState(false);

  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = patients.filter(record =>
        record.patient.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        record.patient.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        record.patient.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredPatients(filtered);
    } else {
      setFilteredPatients(patients);
    }
  }, [searchQuery, patients]);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      // Fetch doctor records (official patient records)
      const response = await api.get('/doctor-records/patients');
      const records = response.data.data || [];

      // Also fetch appointments to ensure we include any patients referenced in appointments
      // (Dashboard counts unique patients from appointments; this keeps the two views consistent)
      let appointments = [];
      try {
        const aptResp = await api.get('/appointments/my-appointments');
        appointments = aptResp.data.data || aptResp.data || [];
      } catch (err) {
        console.error('Failed to fetch appointments while building MyPatients list:', err);
      }

      // Build a map of patientId -> record for quick lookup
      const recordMap = new Map();
      records.forEach(r => {
        if (r && r.patient && r.patient._id) recordMap.set(r.patient._id, r);
      });

      // From appointments, find unique patient objects and add placeholder records for any
      // patient that doesn't already have a doctor record yet.
      const uniqueAptPatients = [];
      const seenAptIds = new Set();
      for (const apt of appointments) {
        const p = apt.patient;
        if (!p || !p._id) continue;
        if (seenAptIds.has(p._id)) continue;
        seenAptIds.add(p._id);
        if (!recordMap.has(p._id)) {
          // Create a minimal record shaped similarly to doctor-records so UI can render it
          uniqueAptPatients.push({
            _id: `appt-${apt._id || p._id}`,
            patient: p,
            totalVisits: 1,
            prescriptions: [],
            labTests: [],
            firstVisitDate: apt.appointmentDate || new Date().toISOString(),
            lastVisitDate: apt.appointmentDate || new Date().toISOString(),
          });
        }
      }

      const combined = [...records, ...uniqueAptPatients];
      setPatients(combined);
      setFilteredPatients(combined);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching patients:', error);
      toast.error('Failed to load patients');
      setLoading(false);
    }
  };

  const syncAllData = async (patientId) => {
    try {
      await api.post(`/doctor-records/sync/all/${patientId}`);
      toast.success('Patient data synced successfully');
      fetchPatients();
    } catch (error) {
      console.error('Error syncing data:', error);
      toast.error('Failed to sync patient data');
    }
  };

  const handleStartChat = async (patientId) => {
    try {
      // Create or get existing chat room with this patient
      const response = await chatApi.getOrCreateChatRoom(patientId);
      const roomId = response.chatRoom._id;
      
      // Navigate to chat page with room ID as URL parameter
      navigate(`/chat/${roomId}`);
    } catch (error) {
      console.error('Error starting chat:', error);
      toast.error('Failed to start chat. Please try again.');
    }
  };

  const autoSyncAllPatients = async () => {
    try {
      setAutoSyncing(true);
      
      // Get all appointments to find unique patients
      console.log('Fetching appointments...');
      const appointmentsResponse = await api.get('/appointments/my-appointments');
      console.log('Appointments response:', appointmentsResponse.data);
      
      const appointments = appointmentsResponse.data.data || appointmentsResponse.data;
      
      if (!Array.isArray(appointments)) {
        console.error('Appointments is not an array:', appointments);
        toast.error('Failed to fetch appointments');
        setAutoSyncing(false);
        return;
      }
      
      // Get unique patient IDs from appointments
      const uniquePatientIds = [...new Set(
        appointments
          .filter(apt => apt.patient && apt.patient._id)
          .map(apt => apt.patient._id)
      )];
      
      console.log('Found unique patients:', uniquePatientIds);
      
      if (uniquePatientIds.length === 0) {
        toast.info('No patients found in your appointments yet. Complete some appointments first!');
        setAutoSyncing(false);
        return;
      }
      
      // Sync each patient
      let syncedCount = 0;
      let failedCount = 0;
      for (const patientId of uniquePatientIds) {
        try {
          console.log(`Syncing patient ${patientId}...`);
          await api.post(`/doctor-records/sync/all/${patientId}`);
          syncedCount++;
        } catch (err) {
          console.error(`Failed to sync patient ${patientId}:`, err);
          console.error('Error response:', err.response?.data);
          failedCount++;
        }
      }
      
      if (syncedCount > 0) {
        toast.success(`Auto-synced ${syncedCount} patient(s) successfully!`);
        fetchPatients();
      } else {
        toast.error(`Failed to sync patients. ${failedCount} errors. Check if backend is restarted.`);
      }
      
      setAutoSyncing(false);
    } catch (error) {
      console.error('Error auto-syncing patients:', error);
      console.error('Error details:', error.response?.data);
      const errorMsg = error.response?.status === 404 
        ? 'Routes not found - Please restart backend server!' 
        : error.response?.data?.message || 'Failed to auto-sync patients';
      toast.error(errorMsg);
      setAutoSyncing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6">
      {/* Animation Styles */}
      <style jsx>{`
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

      <div className="max-w-7xl mx-auto">
        {/* Header */}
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

          <div className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl p-8 border border-white/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-4 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    My Patients
                  </h1>
                  <p className="text-gray-600 mt-1">Complete medical records of patients you've treated</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-blue-600">{patients.length}</p>
                <p className="text-gray-500 text-sm">Total Patients</p>
              </div>
            </div>
            
            {/* Auto-Sync Button */}
            {patients.length === 0 && (
              <div className="mt-6 flex justify-center">
                <button
                  onClick={autoSyncAllPatients}
                  disabled={autoSyncing}
                  className="px-6 py-3 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-xl font-bold hover:from-green-600 hover:to-teal-600 transition-all transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  {autoSyncing ? 'Auto-Syncing Patients...' : '🚀 Auto-Sync All Patients from Appointments'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-6 backdrop-blur-lg bg-white/90 rounded-xl shadow-lg p-4 border border-white/20">
          <div className="relative">
            <input
              type="text"
              placeholder="Search patients by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-5 py-3 pl-12 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-transparent"
            />
            <svg className="w-6 h-6 text-gray-400 absolute left-4 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Patients Grid */}
        {filteredPatients.length === 0 ? (
          <div className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl p-12 text-center border border-white/20">
            <svg className="w-20 h-20 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <p className="text-gray-500 text-lg">
              {searchQuery ? 'No patients found matching your search' : 'No patients yet. Start by completing appointments and creating prescriptions.'}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPatients.map((record) => (
              <div
                key={record._id}
                className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl p-6 border border-white/20 hover:shadow-2xl transition-all transform hover:scale-105 cursor-pointer"
                onClick={() => navigate(`/doctor/patient-record/${record.patient._id}`)}
              >
                {/* Patient Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                      {record.patient.firstName[0]}{record.patient.lastName[0]}
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-gray-800">
                        {record.patient.firstName} {record.patient.lastName}
                      </h3>
                      <p className="text-sm text-gray-500">{record.patient.email}</p>
                    </div>
                  </div>
                </div>

                {/* Patient Info */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-gray-500">Blood Group:</span>
                    <span className="px-2 py-1 bg-red-100 text-red-700 rounded font-bold">
                      {record.patient.bloodGroup || 'N/A'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-gray-500">Gender:</span>
                    <span className="font-semibold text-gray-700">{record.patient.gender || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-gray-500">Phone:</span>
                    <span className="font-semibold text-gray-700">{record.patient.phone || 'N/A'}</span>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="bg-blue-50 rounded-lg p-2 text-center">
                    <p className="text-2xl font-bold text-blue-600">{record.totalVisits}</p>
                    <p className="text-xs text-gray-600">Visits</p>
                  </div>
                  <div className="bg-green-50 rounded-lg p-2 text-center">
                    <p className="text-2xl font-bold text-green-600">{record.prescriptions?.length || 0}</p>
                    <p className="text-xs text-gray-600">Prescriptions</p>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-2 text-center">
                    <p className="text-2xl font-bold text-purple-600">{record.labTests?.length || 0}</p>
                    <p className="text-xs text-gray-600">Lab Tests</p>
                  </div>
                </div>

                {/* Dates */}
                <div className="border-t pt-3 space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">First Visit:</span>
                    <span className="font-semibold text-gray-700">
                      {new Date(record.firstVisitDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Last Visit:</span>
                    <span className="font-semibold text-gray-700">
                      {new Date(record.lastVisitDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/doctor/patient-record/${record.patient._id}`);
                    }}
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-bold hover:from-blue-600 hover:to-purple-600 transition-all text-sm"
                  >
                    View Record
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStartChat(record.patient._id);
                    }}
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-lg font-bold hover:from-green-600 hover:to-teal-600 transition-all text-sm"
                  >
                    💬 Chat
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      syncAllData(record.patient._id);
                    }}
                    className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg font-bold hover:from-orange-600 hover:to-red-600 transition-all text-sm"
                    title="Sync all data"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

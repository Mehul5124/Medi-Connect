import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const Prescriptions = () => {
  const navigate = useNavigate();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('active');
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchPrescriptions();
  }, [statusFilter]);

  const fetchPrescriptions = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/prescriptions/doctor/my-prescriptions?status=${statusFilter}`);
      const data = response.data.data?.prescriptions || response.data.prescriptions || [];
      // Ensure data is an array and filter out any invalid entries
      const validData = Array.isArray(data) ? data.filter(p => p && p._id) : [];
      setPrescriptions(validData);
    } catch (error) {
      console.error('Error fetching prescriptions:', error);
      toast.error(error.response?.data?.message || 'Failed to load prescriptions');
      setPrescriptions([]);
    } finally {
      setLoading(false);
    }
  };

  const viewPrescription = async (id) => {
    try {
      const response = await api.get(`/prescriptions/${id}`);
      const data = response.data.data?.prescription || response.data.prescription;
      setSelectedPrescription(data);
      setShowModal(true);
    } catch (error) {
      console.error('Error fetching prescription:', error);
      toast.error('Failed to load prescription details');
    }
  };

  const downloadPrescription = async (prescription) => {
    try {
      const response = await api.get(`/prescriptions/${prescription._id}/download`);
      const data = response.data.data?.prescription || response.data.prescription;
      
      console.log('============ DOWNLOAD DEBUG ============');
      console.log('Full response:', response.data);
      console.log('Prescription data:', data);
      console.log('Doctor:', data.doctor);
      console.log('Doctor name:', data.doctor?.name);
      console.log('Patient:', data.patient);
      console.log('Patient name:', data.patient?.name);
      console.log('=======================================');
      
      // Generate PDF-like print view
      const printWindow = window.open('', '', 'height=800,width=800');
      printWindow.document.write(generatePrescriptionHTML(data));
      printWindow.document.close();
      printWindow.print();
      
      toast.success('Prescription ready for download');
    } catch (error) {
      console.error('Error downloading prescription:', error);
      toast.error('Failed to download prescription');
    }
  };

  const generatePrescriptionHTML = (prescription) => {
    // Safely extract values with fallbacks
    const doctorName = prescription.doctor?.firstName && prescription.doctor?.lastName 
      ? `${prescription.doctor.firstName} ${prescription.doctor.lastName}` 
      : 'Doctor Name Not Available';
    const doctorSpec = prescription.doctor?.specialization || 'Specialist';
    const doctorEmail = prescription.doctor?.email || 'N/A';
    const doctorPhone = prescription.doctor?.phone || 'N/A';
    
    const patientName = prescription.patient?.firstName && prescription.patient?.lastName
      ? `${prescription.patient.firstName} ${prescription.patient.lastName}`
      : 'Patient Name Not Available';
    const patientEmail = prescription.patient?.email || 'N/A';
    const patientPhone = prescription.patient?.phone || 'N/A';
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Prescription - ${patientName}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; }
          .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
          .section { margin: 20px 0; }
          .medicine { background: #f5f5f5; padding: 15px; margin: 10px 0; border-left: 4px solid #4F46E5; }
          .signature { margin-top: 50px; border-top: 2px solid #333; padding-top: 20px; }
          h1 { color: #4F46E5; }
          h3 { color: #333; margin-bottom: 10px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Medical Prescription</h1>
          <p><strong>Dr. ${doctorName}</strong></p>
          <p>${doctorSpec}</p>
          <p>Email: ${doctorEmail} | Phone: ${doctorPhone}</p>
        </div>
        
        <div class="section">
          <h3>Patient Information</h3>
          <p><strong>Name:</strong> ${patientName}</p>
          <p><strong>Email:</strong> ${patientEmail}</p>
          <p><strong>Phone:</strong> ${patientPhone}</p>
          <p><strong>Date:</strong> ${format(new Date(prescription.createdAt), 'PPP')}</p>
        </div>
        
        <div class="section">
          <h3>Diagnosis</h3>
          <p>${prescription.diagnosis}</p>
        </div>
        
        <div class="section">
          <h3>Prescribed Medicines</h3>
          ${prescription.medicines.map((med, index) => `
            <div class="medicine">
              <p><strong>${index + 1}. ${med.name}</strong></p>
              <p><strong>Dosage:</strong> ${med.dosage}</p>
              <p><strong>Frequency:</strong> ${med.frequency}</p>
              <p><strong>Duration:</strong> ${med.duration}</p>
              ${med.instructions ? `<p><strong>Instructions:</strong> ${med.instructions}</p>` : ''}
            </div>
          `).join('')}
        </div>
        
        ${prescription.instructions ? `
          <div class="section">
            <h3>General Instructions</h3>
            <p>${prescription.instructions}</p>
          </div>
        ` : ''}
        
        ${prescription.notes ? `
          <div class="section">
            <h3>Additional Notes</h3>
            <p>${prescription.notes}</p>
          </div>
        ` : ''}
        
        <div class="signature">
          <p><strong>Digital Signature:</strong> ${prescription.digitalSignature}</p>
          <p><strong>Date:</strong> ${format(new Date(prescription.createdAt), 'PPP')}</p>
        </div>
      </body>
      </html>
    `;
  };

  const filteredPrescriptions = React.useMemo(() => {
    if (!Array.isArray(prescriptions) || prescriptions.length === 0) {
      return [];
    }
    
    if (!searchTerm || searchTerm.trim() === '') {
      return prescriptions;
    }
    
    return prescriptions.filter((prescription) => {
      try {
        const patientFirstName = prescription?.patient?.firstName || '';
        const patientLastName = prescription?.patient?.lastName || '';
        const patientName = `${patientFirstName} ${patientLastName}`.trim();
        const diagnosis = prescription?.diagnosis || '';
        const searchLower = searchTerm.toLowerCase();
        
        return patientName.toLowerCase().includes(searchLower) ||
               patientFirstName.toLowerCase().includes(searchLower) ||
               patientLastName.toLowerCase().includes(searchLower) ||
               diagnosis.toLowerCase().includes(searchLower);
      } catch (error) {
        console.error('Error filtering prescription:', error, prescription);
        return false;
      }
    });
  }, [prescriptions, searchTerm]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6 relative overflow-hidden">
      {/* Animated Background Blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-32 left-1/2 w-96 h-96 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>

      <div className="max-w-7xl mx-auto relative z-10">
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
          <div className="backdrop-blur-lg bg-white/80 rounded-2xl shadow-xl p-8 border border-white/20">
            <div className="flex justify-between items-center">
              <div>
                <div className="flex items-center gap-4 mb-3">
                  <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl shadow-lg">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                      My Prescriptions
                    </h1>
                    <p className="text-gray-600 mt-1">View and manage all prescriptions you've created</p>
                  </div>
                </div>
              </div>
              <button
                onClick={() => navigate('/doctor/prescriptions/create')}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white rounded-xl hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 transition-all duration-200 shadow-lg hover:shadow-xl font-semibold transform hover:scale-105 flex items-center group"
              >
                <svg className="w-5 h-5 mr-2 group-hover:rotate-90 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Create New Prescription
              </button>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="backdrop-blur-lg bg-white/80 rounded-2xl shadow-xl p-6 mb-6 border border-white/20 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="transform hover:scale-[1.01] transition-transform duration-200">
              <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                <div className="p-1.5 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg mr-2">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                Search
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by patient name or diagnosis..."
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/90 hover:border-blue-300"
              />
            </div>
            <div className="transform hover:scale-[1.01] transition-transform duration-200">
              <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                <div className="p-1.5 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg mr-2">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                </div>
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-purple-500/20 focus:border-purple-500 transition-all duration-200 bg-white/90 hover:border-purple-300"
              >
                <option value="">All</option>
                <option value="active">Active</option>
                <option value="deleted">Deleted</option>
              </select>
            </div>
          </div>
        </div>

        {/* Prescriptions List */}
        {loading ? (
          <div className="flex flex-col justify-center items-center h-64 backdrop-blur-lg bg-white/80 rounded-2xl border border-white/20">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-200"></div>
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent absolute top-0"></div>
            </div>
            <p className="mt-4 text-gray-600 font-medium">Loading prescriptions...</p>
          </div>
        ) : filteredPrescriptions.length === 0 ? (
          <div className="backdrop-blur-lg bg-white/80 rounded-2xl shadow-xl p-12 text-center border border-white/20 animate-fade-in">
            <div className="inline-block p-6 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full mb-4">
              <svg className="w-16 h-16 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">No Prescriptions Found</h3>
            <p className="text-gray-600 mb-6">Start by creating your first prescription</p>
            <button
              onClick={() => navigate('/doctor/prescriptions/create')}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl font-medium transform hover:scale-105"
            >
              Create Prescription
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 animate-fade-in">
            {filteredPrescriptions.map((prescription) => (
              <div
                key={prescription._id}
                className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 p-6 border border-white/20 transform hover:scale-[1.01] group"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg group-hover:scale-110 transition-transform duration-300">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                      <h3 className="text-xl font-bold text-gray-800">
                        {prescription.patient?.firstName && prescription.patient?.lastName
                          ? `${prescription.patient.firstName} ${prescription.patient.lastName}`
                          : prescription.patient?.firstName || 'Patient Name Not Available'}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold shadow-md ${
                        prescription.status === 'active' 
                          ? 'bg-gradient-to-r from-green-400 to-emerald-500 text-white' 
                          : 'bg-gradient-to-r from-red-400 to-pink-500 text-white'
                      }`}>
                        {prescription.status === 'active' ? '✓ Active' : '✗ Deleted'}
                      </span>
                    </div>
                    <div className="space-y-2 ml-1">
                      <p className="text-gray-700 flex items-start">
                        <span className="font-semibold text-purple-600 mr-2 min-w-[100px]">Diagnosis:</span>
                        <span className="flex-1">{prescription.diagnosis}</span>
                      </p>
                      <p className="text-gray-600 flex items-center">
                        <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                        <strong className="mr-2">Medicines:</strong> 
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm font-semibold">
                          {prescription.medicines?.length || 0} prescribed
                        </span>
                      </p>
                      <p className="text-gray-600 flex items-center">
                        <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                        <strong className="mr-2">Created:</strong> 
                        <span className="text-sm">{format(new Date(prescription.createdAt), 'PPP')}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3 ml-4">
                    <button
                      onClick={() => viewPrescription(prescription._id)}
                      className="px-5 py-2.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl hover:from-blue-600 hover:to-cyan-600 transition-all duration-200 font-semibold shadow-md hover:shadow-lg transform hover:scale-105 flex items-center group/btn"
                    >
                      <svg className="w-4 h-4 mr-2 group-hover/btn:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      View
                    </button>
                    <button
                      onClick={() => downloadPrescription(prescription)}
                      className="px-5 py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all duration-200 font-semibold shadow-md hover:shadow-lg transform hover:scale-105 flex items-center group/btn"
                    >
                      <svg className="w-4 h-4 mr-2 group-hover/btn:translate-y-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      Download
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* View Modal */}
      {showModal && selectedPrescription && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-gradient-to-br from-white via-blue-50/30 to-purple-50/30 backdrop-blur-xl rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden border border-white/20 animate-scale-in">
            {/* Modal Header */}
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 p-6 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 backdrop-blur-md rounded-xl">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-white">Prescription Details</h2>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-xl transition-all duration-200 group"
              >
                <svg className="w-6 h-6 text-white group-hover:rotate-90 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(90vh-180px)]">
              {/* Patient Info */}
              <div className="backdrop-blur-lg bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-2xl p-5 border-2 border-blue-200/50 transform hover:scale-[1.01] transition-transform duration-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="p-2 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <h3 className="font-bold text-gray-800 text-lg">Patient Information</h3>
                </div>
                <div className="space-y-2 ml-2">
                  <p className="text-gray-700"><strong className="text-blue-600">Name:</strong> {selectedPrescription.patient?.firstName && selectedPrescription.patient?.lastName ? `${selectedPrescription.patient.firstName} ${selectedPrescription.patient.lastName}` : 'N/A'}</p>
                  <p className="text-gray-700"><strong className="text-blue-600">Email:</strong> {selectedPrescription.patient?.email}</p>
                  <p className="text-gray-700"><strong className="text-blue-600">Phone:</strong> {selectedPrescription.patient?.phone || 'N/A'}</p>
                </div>
              </div>

              {/* Diagnosis */}
              <div className="backdrop-blur-lg bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-2xl p-5 border-2 border-purple-200/50 transform hover:scale-[1.01] transition-transform duration-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  <h3 className="font-bold text-gray-800 text-lg">Diagnosis</h3>
                </div>
                <p className="text-gray-700 ml-2">{selectedPrescription.diagnosis}</p>
              </div>

              {/* Medicines */}
              <div className="backdrop-blur-lg bg-gradient-to-br from-emerald-500/10 to-green-500/10 rounded-2xl p-5 border-2 border-emerald-200/50">
                <div className="flex items-center gap-2 mb-4">
                  <div className="p-2 bg-gradient-to-br from-emerald-500 to-green-500 rounded-lg">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                    </svg>
                  </div>
                  <h3 className="font-bold text-gray-800 text-lg">Prescribed Medicines</h3>
                </div>
                <div className="space-y-3">
                  {selectedPrescription.medicines?.map((medicine, index) => (
                    <div key={index} className="bg-white/80 backdrop-blur-sm rounded-xl p-4 border-l-4 border-gradient-to-b from-emerald-500 to-green-500 shadow-md transform hover:scale-[1.02] transition-transform duration-200">
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-emerald-500 to-green-500 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-gray-800 text-lg mb-2">{medicine.name}</p>
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div className="flex items-center gap-2">
                              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                              <p><strong className="text-gray-700">Dosage:</strong> <span className="text-gray-600">{medicine.dosage}</span></p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                              <p><strong className="text-gray-700">Frequency:</strong> <span className="text-gray-600">{medicine.frequency}</span></p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="w-2 h-2 bg-pink-500 rounded-full"></span>
                              <p><strong className="text-gray-700">Duration:</strong> <span className="text-gray-600">{medicine.duration}</span></p>
                            </div>
                            {medicine.instructions && (
                              <div className="col-span-2 flex items-start gap-2 mt-1">
                                <span className="w-2 h-2 bg-green-500 rounded-full mt-1.5"></span>
                                <p><strong className="text-gray-700">Instructions:</strong> <span className="text-gray-600">{medicine.instructions}</span></p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Instructions */}
              {selectedPrescription.instructions && (
                <div className="backdrop-blur-lg bg-gradient-to-br from-indigo-500/10 to-blue-500/10 rounded-2xl p-5 border-2 border-indigo-200/50 transform hover:scale-[1.01] transition-transform duration-200">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="p-2 bg-gradient-to-br from-indigo-500 to-blue-500 rounded-lg">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <h3 className="font-bold text-gray-800 text-lg">General Instructions</h3>
                  </div>
                  <p className="text-gray-700 ml-2">{selectedPrescription.instructions}</p>
                </div>
              )}

              {/* Notes */}
              {selectedPrescription.notes && (
                <div className="backdrop-blur-lg bg-gradient-to-br from-amber-500/10 to-yellow-500/10 rounded-2xl p-5 border-2 border-amber-200/50 transform hover:scale-[1.01] transition-transform duration-200">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="p-2 bg-gradient-to-br from-amber-500 to-yellow-500 rounded-lg">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </div>
                    <h3 className="font-bold text-gray-800 text-lg">Additional Notes</h3>
                  </div>
                  <p className="text-gray-700 ml-2">{selectedPrescription.notes}</p>
                </div>
              )}

              {/* Signature */}
              <div className="backdrop-blur-lg bg-gradient-to-br from-gray-100 to-gray-50 rounded-2xl p-5 border-2 border-gray-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="p-2 bg-gradient-to-br from-gray-600 to-gray-700 rounded-lg">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                  </div>
                  <h3 className="font-bold text-gray-800 text-lg">Signature & Date</h3>
                </div>
                <div className="ml-2 space-y-2">
                  <p className="text-gray-700">
                    <strong className="text-gray-600">Digital Signature:</strong> 
                    <span className="font-serif text-lg italic ml-2 text-gray-800">{selectedPrescription.digitalSignature}</span>
                  </p>
                  <p className="text-gray-700">
                    <strong className="text-gray-600">Date:</strong> 
                    <span className="ml-2">{format(new Date(selectedPrescription.createdAt), 'PPP')}</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t-2 border-gray-200 p-6 bg-white/80 backdrop-blur-lg flex gap-4">
              <button
                onClick={() => downloadPrescription(selectedPrescription)}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white rounded-xl hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 transition-all duration-200 font-bold shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center group"
              >
                <svg className="w-5 h-5 mr-2 group-hover:translate-y-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download Prescription
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 font-semibold shadow-md transform hover:scale-105 flex items-center justify-center group"
              >
                <svg className="w-5 h-5 mr-2 group-hover:rotate-90 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Prescriptions;

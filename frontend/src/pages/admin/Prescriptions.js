import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const Prescriptions = () => {
  const navigate = useNavigate();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, active: 0, deleted: 0 });
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 0 });

  useEffect(() => {
    fetchPrescriptions();
  }, [statusFilter, currentPage]);

  const fetchPrescriptions = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/prescriptions/all/list`, {
        params: {
          status: statusFilter,
          search: searchTerm,
          page: currentPage,
          limit: 10
        }
      });
      
      const data = response.data.data || response.data;
      setPrescriptions(data.prescriptions || []);
      setStats(data.stats || { total: 0, active: 0, deleted: 0 });
      setPagination(data.pagination || { total: 0, pages: 0 });
    } catch (error) {
      console.error('Error fetching prescriptions:', error);
      toast.error('Failed to load prescriptions');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setCurrentPage(1);
    fetchPrescriptions();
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

  const downloadPrescription = (prescription) => {
    const printWindow = window.open('', '', 'height=800,width=800');
    printWindow.document.write(generatePrescriptionHTML(prescription));
    printWindow.document.close();
    printWindow.print();
  };

  const generatePrescriptionHTML = (prescription) => {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Prescription - Admin Copy</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; }
          .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
          .section { margin: 20px 0; }
          .medicine { background: #f5f5f5; padding: 15px; margin: 10px 0; border-left: 4px solid #4F46E5; }
          .signature { margin-top: 50px; border-top: 2px solid #333; padding-top: 20px; }
          .audit { background: #FEF3C7; padding: 15px; border-left: 4px solid #F59E0B; margin: 20px 0; }
          h1 { color: #4F46E5; }
          h3 { color: #333; margin-bottom: 10px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Medical Prescription - Admin Copy</h1>
          <p><strong>Dr. ${prescription.doctor?.name}</strong></p>
          <p>${prescription.doctor?.specialization || 'Specialist'}</p>
          <p>Email: ${prescription.doctor?.email} | Phone: ${prescription.doctor?.phone || 'N/A'}</p>
        </div>
        
        ${prescription.status === 'deleted' ? `
          <div class="audit">
            <h3>⚠️ DELETED PRESCRIPTION</h3>
            <p><strong>Deleted At:</strong> ${prescription.deletedAt ? format(new Date(prescription.deletedAt), 'PPP pp') : 'N/A'}</p>
            <p><strong>Deleted By:</strong> ${prescription.deletedBy?.name || 'Unknown'} (${prescription.deletedBy?.email || 'N/A'})</p>
          </div>
        ` : ''}
        
        <div class="section">
          <h3>Patient Information</h3>
          <p><strong>Name:</strong> ${prescription.patient?.name}</p>
          <p><strong>Email:</strong> ${prescription.patient?.email}</p>
          <p><strong>Phone:</strong> ${prescription.patient?.phone || 'N/A'}</p>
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
          <p><strong>Created:</strong> ${format(new Date(prescription.createdAt), 'PPP pp')}</p>
          <p><strong>Prescription ID:</strong> ${prescription._id}</p>
        </div>
        
        <div style="margin-top: 30px; font-size: 11px; color: #666; text-align: center;">
          <p>This is an administrative copy for audit purposes only.</p>
        </div>
      </body>
      </html>
    `;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/admin/dashboard')}
            className="flex items-center text-blue-600 hover:text-blue-700 mb-4 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Dashboard
          </button>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Prescription Management</h1>
          <p className="text-gray-600">View and manage all prescriptions with full audit trail</p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">Total Prescriptions</h3>
            <p className="text-4xl font-bold">{stats.total}</p>
          </div>
          <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">Active</h3>
            <p className="text-4xl font-bold">{stats.active}</p>
          </div>
          <div className="bg-gradient-to-r from-red-500 to-red-600 rounded-xl shadow-lg p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">Deleted</h3>
            <p className="text-4xl font-bold">{stats.deleted}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="Search by patient, doctor, or diagnosis..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  onClick={handleSearch}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Search
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Status</option>
                <option value="active">Active Only</option>
                <option value="deleted">Deleted Only</option>
              </select>
            </div>
          </div>
        </div>

        {/* Prescriptions List */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : prescriptions.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No Prescriptions Found</h3>
            <p className="text-gray-600">Try adjusting your filters</p>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {prescriptions.map((prescription) => (
                <div
                  key={prescription._id}
                  className={`bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6 ${
                    prescription.status === 'deleted' ? 'border-l-4 border-red-500 bg-red-50' : ''
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-semibold text-gray-800">
                          {prescription.patient?.name}
                        </h3>
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                        <p className="text-gray-600">Dr. {prescription.doctor?.name}</p>
                        <span className={`ml-2 px-3 py-1 rounded-full text-sm font-medium ${
                          prescription.status === 'active' 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {prescription.status === 'active' ? '✓ Active' : '✗ Deleted'}
                        </span>
                      </div>
                      <p className="text-gray-600 mb-1">
                        <strong>Diagnosis:</strong> {prescription.diagnosis}
                      </p>
                      <p className="text-sm text-gray-500">
                        <strong>Medicines:</strong> {prescription.medicines?.length || 0} prescribed
                      </p>
                      <p className="text-sm text-gray-500">
                        <strong>Created:</strong> {format(new Date(prescription.createdAt), 'PPP')}
                      </p>
                      {prescription.status === 'deleted' && prescription.deletedAt && (
                        <p className="text-sm text-red-600 mt-2">
                          <strong>Deleted:</strong> {format(new Date(prescription.deletedAt), 'PPP')} by {prescription.deletedBy?.name || 'Unknown'}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => viewPrescription(prescription._id)}
                        className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors font-medium"
                      >
                        View Full Details
                      </button>
                      <button
                        onClick={() => downloadPrescription(prescription)}
                        className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors font-medium"
                      >
                        Print
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="mt-6 flex justify-center gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="px-4 py-2 text-gray-700">
                  Page {currentPage} of {pagination.pages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(pagination.pages, prev + 1))}
                  disabled={currentPage === pagination.pages}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* View Modal - Similar to patient view but with audit info */}
      {showModal && selectedPrescription && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className={`sticky top-0 p-6 ${
              selectedPrescription.status === 'deleted' 
                ? 'bg-gradient-to-r from-red-600 to-red-700' 
                : 'bg-gradient-to-r from-blue-600 to-purple-600'
            }`}>
              <div className="flex justify-between items-start">
                <div className="text-white">
                  <h2 className="text-2xl font-bold mb-1">Prescription Details (Admin View)</h2>
                  <p className="text-blue-100">Dr. {selectedPrescription.doctor?.name}</p>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-white hover:text-gray-200 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Audit Trail for Deleted */}
              {selectedPrescription.status === 'deleted' && (
                <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
                  <h3 className="font-semibold text-red-800 mb-2">⚠️ Deleted Prescription - Audit Trail</h3>
                  <p className="text-sm text-red-700"><strong>Deleted At:</strong> {selectedPrescription.deletedAt ? format(new Date(selectedPrescription.deletedAt), 'PPP pp') : 'N/A'}</p>
                  <p className="text-sm text-red-700"><strong>Deleted By:</strong> {selectedPrescription.deletedBy?.name || 'Unknown'} ({selectedPrescription.deletedBy?.email || 'N/A'})</p>
                  <p className="text-xs text-red-600 mt-2">This record is kept for security and audit purposes</p>
                </div>
              )}

              {/* System Info */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h3 className="font-semibold text-gray-800 mb-2">System Information</h3>
                <p className="text-sm"><strong>Prescription ID:</strong> {selectedPrescription._id}</p>
                <p className="text-sm"><strong>Created:</strong> {format(new Date(selectedPrescription.createdAt), 'PPP pp')}</p>
                <p className="text-sm"><strong>Last Updated:</strong> {format(new Date(selectedPrescription.updatedAt), 'PPP pp')}</p>
              </div>

              {/* Doctor & Patient Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-800 mb-2">Doctor</h3>
                  <p className="text-sm"><strong>Name:</strong> Dr. {selectedPrescription.doctor?.name}</p>
                  <p className="text-sm"><strong>Specialization:</strong> {selectedPrescription.doctor?.specialization || 'N/A'}</p>
                  <p className="text-sm"><strong>Email:</strong> {selectedPrescription.doctor?.email}</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-800 mb-2">Patient</h3>
                  <p className="text-sm"><strong>Name:</strong> {selectedPrescription.patient?.name}</p>
                  <p className="text-sm"><strong>Email:</strong> {selectedPrescription.patient?.email}</p>
                  <p className="text-sm"><strong>Phone:</strong> {selectedPrescription.patient?.phone || 'N/A'}</p>
                </div>
              </div>

              {/* Rest of prescription details (same as patient view) */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">Diagnosis</h3>
                <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedPrescription.diagnosis}</p>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-3">Prescribed Medicines</h3>
                <div className="space-y-3">
                  {selectedPrescription.medicines?.map((medicine, index) => (
                    <div key={index} className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4 border-l-4 border-purple-500">
                      <p className="font-semibold text-gray-800 mb-2">{index + 1}. {medicine.name}</p>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <p><strong>Dosage:</strong> {medicine.dosage}</p>
                        <p><strong>Frequency:</strong> {medicine.frequency}</p>
                        <p><strong>Duration:</strong> {medicine.duration}</p>
                        {medicine.instructions && (
                          <p className="col-span-2 mt-1"><strong>Instructions:</strong> {medicine.instructions}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {selectedPrescription.instructions && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">General Instructions</h3>
                  <p className="text-gray-700 bg-yellow-50 p-3 rounded-lg">{selectedPrescription.instructions}</p>
                </div>
              )}

              {selectedPrescription.notes && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">Additional Notes</h3>
                  <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedPrescription.notes}</p>
                </div>
              )}

              <div className="border-t pt-4 bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-700">
                  <strong>Digital Signature:</strong> {selectedPrescription.digitalSignature}
                </p>
              </div>
            </div>
            
            <div className="border-t p-6 flex gap-4">
              <button
                onClick={() => downloadPrescription(selectedPrescription)}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all font-medium"
              >
                Print Admin Copy
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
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

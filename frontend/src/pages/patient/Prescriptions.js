import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const Prescriptions = () => {
  const navigate = useNavigate();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const fetchPrescriptions = async () => {
    try {
      setLoading(true);
      const response = await api.get('/prescriptions/my-prescriptions');
      const data = response.data.data?.prescriptions || response.data.prescriptions || [];
      setPrescriptions(data);
    } catch (error) {
      console.error('Error fetching prescriptions:', error);
      toast.error('Failed to load prescriptions');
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
      
      // Generate PDF-like print view
      const printWindow = window.open('', '', 'height=800,width=800');
      printWindow.document.write(generatePrescriptionHTML(data));
      printWindow.document.close();
      printWindow.print();
      
      toast.success('Prescription ready for download/print');
    } catch (error) {
      console.error('Error downloading prescription:', error);
      toast.error('Failed to download prescription');
    }
  };

  const generatePrescriptionHTML = (prescription) => {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Prescription - ${prescription.patient?.name}</title>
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
          <p><strong>Dr. ${prescription.doctor?.name}</strong></p>
          <p>${prescription.doctor?.specialization || 'Specialist'}</p>
          <p>Email: ${prescription.doctor?.email} | Phone: ${prescription.doctor?.phone || 'N/A'}</p>
        </div>
        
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
          <p><strong>Date:</strong> ${format(new Date(prescription.createdAt), 'PPP')}</p>
        </div>
        
        <div style="margin-top: 30px; font-size: 12px; color: #666; text-align: center;">
          <p>This is a digitally signed prescription. Please verify authenticity if required.</p>
        </div>
      </body>
      </html>
    `;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/patient/dashboard')}
            className="flex items-center text-blue-600 hover:text-blue-700 mb-4 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Dashboard
          </button>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">My Prescriptions</h1>
          <p className="text-gray-600">View and download your medical prescriptions</p>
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
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No Prescriptions Yet</h3>
            <p className="text-gray-600">Your prescriptions will appear here once a doctor creates one for you</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {prescriptions.map((prescription) => (
              <div
                key={prescription._id}
                className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow overflow-hidden"
              >
                <div className="bg-gradient-to-r from-blue-500 to-purple-500 px-6 py-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-xl font-semibold text-white">
                        Dr. {prescription.doctor?.name}
                      </h3>
                      <p className="text-blue-100 text-sm">
                        {prescription.doctor?.specialization || 'Specialist'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-white text-sm">Prescribed on</p>
                      <p className="text-blue-100 font-medium">
                        {format(new Date(prescription.createdAt), 'MMM dd, yyyy')}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <div className="mb-4">
                    <p className="text-gray-600 mb-1">
                      <strong className="text-gray-800">Diagnosis:</strong> {prescription.diagnosis}
                    </p>
                    <p className="text-gray-600">
                      <strong className="text-gray-800">Medicines:</strong> {prescription.medicines?.length || 0} prescribed
                    </p>
                  </div>
                  
                  {/* Medicine Preview */}
                  <div className="bg-gray-50 rounded-lg p-4 mb-4">
                    <h4 className="font-semibold text-gray-800 mb-2">Medicines:</h4>
                    <ul className="space-y-1">
                      {prescription.medicines?.slice(0, 3).map((med, index) => (
                        <li key={index} className="text-sm text-gray-700">
                          • {med.name} - {med.dosage} ({med.frequency})
                        </li>
                      ))}
                      {prescription.medicines?.length > 3 && (
                        <li className="text-sm text-blue-600 font-medium">
                          + {prescription.medicines.length - 3} more
                        </li>
                      )}
                    </ul>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => viewPrescription(prescription._id)}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-md"
                    >
                      View Details
                    </button>
                    <button
                      onClick={() => downloadPrescription(prescription)}
                      className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium shadow-md"
                    >
                      Download / Print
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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 p-6">
              <div className="flex justify-between items-start">
                <div className="text-white">
                  <h2 className="text-2xl font-bold mb-1">Prescription Details</h2>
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
              {/* Doctor Info */}
              <div className="bg-blue-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-800 mb-2">Doctor Information</h3>
                <p><strong>Name:</strong> Dr. {selectedPrescription.doctor?.name}</p>
                <p><strong>Specialization:</strong> {selectedPrescription.doctor?.specialization || 'N/A'}</p>
                <p><strong>Email:</strong> {selectedPrescription.doctor?.email}</p>
                <p><strong>Phone:</strong> {selectedPrescription.doctor?.phone || 'N/A'}</p>
              </div>

              {/* Diagnosis */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">Diagnosis</h3>
                <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedPrescription.diagnosis}</p>
              </div>

              {/* Medicines */}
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

              {/* Instructions */}
              {selectedPrescription.instructions && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">General Instructions</h3>
                  <p className="text-gray-700 bg-yellow-50 p-3 rounded-lg border-l-4 border-yellow-500">
                    {selectedPrescription.instructions}
                  </p>
                </div>
              )}

              {/* Notes */}
              {selectedPrescription.notes && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">Additional Notes</h3>
                  <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedPrescription.notes}</p>
                </div>
              )}

              {/* Signature */}
              <div className="border-t pt-4 bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-700 mb-1">
                  <strong>Digital Signature:</strong> {selectedPrescription.digitalSignature}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Date:</strong> {format(new Date(selectedPrescription.createdAt), 'PPP')}
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  ⚠️ This prescription cannot be modified after creation for security reasons
                </p>
              </div>
            </div>
            
            <div className="border-t p-6 flex gap-4">
              <button
                onClick={() => downloadPrescription(selectedPrescription)}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all font-medium shadow-lg"
              >
                Download / Print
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

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { toast } from 'react-toastify';

export default function MedicalHistory() {
  const navigate = useNavigate();
  const [medicalHistory, setMedicalHistory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('allergies');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [formData, setFormData] = useState({});
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    fetchMedicalHistory();
  }, []);

  const fetchMedicalHistory = async () => {
    try {
      setLoading(true);
      const response = await api.get('/medical-history');
      console.log('Medical history response:', response.data);
      setMedicalHistory(response.data.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching medical history:', error);
      console.error('Error response:', error.response);
      const errorMessage = error.response?.data?.message || 'Failed to load medical history';
      toast.error(errorMessage);
      setLoading(false);
    }
  };

  const openModal = (type) => {
    setModalType(type);
    setFormData({});
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setModalType('');
    setFormData({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      let endpoint = '';
      
      switch (modalType) {
        case 'allergy':
          endpoint = '/medical-history/allergies';
          break;
        case 'medication':
          endpoint = '/medical-history/medications';
          break;
        case 'pastCondition':
          endpoint = '/medical-history/past-conditions';
          break;
        case 'chronicCondition':
          endpoint = '/medical-history/chronic-conditions';
          break;
        case 'surgery':
          endpoint = '/medical-history/surgeries';
          break;
        case 'familyHistory':
          endpoint = '/medical-history/family-history';
          break;
        default:
          return;
      }
      
      await api.post(endpoint, formData);
      toast.success('Added successfully!');
      closeModal();
      fetchMedicalHistory();
    } catch (error) {
      console.error('Error adding item:', error);
      toast.error(error.response?.data?.message || 'Failed to add item');
    }
  };

  const handleDelete = async (itemId, fieldName) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    
    try {
      await api.delete(`/medical-history/item/${itemId}`, {
        data: { fieldName }
      });
      toast.success('Deleted successfully');
      fetchMedicalHistory();
    } catch (error) {
      console.error('Error deleting item:', error);
      toast.error('Failed to delete item');
    }
  };

  const handleDocumentUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('document', file);
    formData.append('documentName', file.name);
    formData.append('documentType', 'other');

    try {
      await api.post('/medical-history/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Document uploaded successfully');
      fetchMedicalHistory();
    } catch (error) {
      console.error('Error uploading document:', error);
      toast.error('Failed to upload document');
    }
  };

  const handleSyncPrescriptions = async () => {
    if (!window.confirm('This will automatically add medications and conditions from your prescriptions. Continue?')) {
      return;
    }
    
    try {
      setSyncing(true);
      const response = await api.post('/medical-history/sync-prescriptions');
      console.log('Sync response:', response.data);
      toast.success(`Synced! Added ${response.data.medicationsAdded} medications and ${response.data.conditionsAdded} conditions`);
      fetchMedicalHistory();
    } catch (error) {
      console.error('Error syncing prescriptions:', error);
      console.error('Error details:', error.response?.data);
      const errorMsg = error.response?.data?.message || error.response?.status === 404 ? 'Route not found - Please restart backend server' : 'Failed to sync prescriptions';
      toast.error(errorMsg);
    } finally {
      setSyncing(false);
    }
  };

  const handleImportProfile = async () => {
    if (!window.confirm('This will import emergency contact and blood group from your profile. Continue?')) {
      return;
    }
    
    try {
      setSyncing(true);
      const response = await api.post('/medical-history/import-profile');
      console.log('Import response:', response.data);
      toast.success(`Imported ${response.data.itemsImported} items from your profile`);
      fetchMedicalHistory();
    } catch (error) {
      console.error('Error importing profile:', error);
      console.error('Error details:', error.response?.data);
      const errorMsg = error.response?.data?.message || error.response?.status === 404 ? 'Route not found - Please restart backend server' : 'Failed to import profile data';
      toast.error(errorMsg);
    } finally {
      setSyncing(false);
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

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Back Button & Header */}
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
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-4 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Medical History
                  </h1>
                  <p className="text-gray-600 mt-1">Manage your complete health records</p>
                </div>
              </div>
              
              {/* Auto-Sync Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={handleImportProfile}
                  disabled={syncing}
                  className="px-4 py-2 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-xl font-bold hover:from-green-600 hover:to-teal-600 transition-all transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Import Profile
                </button>
                <button
                  onClick={handleSyncPrescriptions}
                  disabled={syncing}
                  className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-bold hover:from-orange-600 hover:to-red-600 transition-all transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Sync Prescriptions
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="backdrop-blur-lg bg-white/80 rounded-2xl shadow-xl p-2 mb-6 border border-white/20 animate-fade-in-down">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'allergies', label: '🤧 Allergies', icon: '🤧' },
              { id: 'medications', label: '💊 Medications', icon: '💊' },
              { id: 'conditions', label: '🏥 Conditions', icon: '🏥' },
              { id: 'surgeries', label: '⚕️ Surgeries', icon: '⚕️' },
              { id: 'family', label: '👨‍👩‍👧‍👦 Family History', icon: '👨‍👩‍👧‍👦' },
              { id: 'documents', label: '📄 Documents', icon: '📄' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 min-w-[150px] py-3 px-4 rounded-xl font-bold transition-all duration-300 transform hover:scale-105 ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                    : 'text-gray-600 hover:bg-white/50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content based on active tab */}
        <div className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl p-8 border border-white/20 animate-fade-in-up">
          {/* Allergies Tab */}
          {activeTab === 'allergies' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">🤧 Allergies</h2>
                <button
                  onClick={() => openModal('allergy')}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-bold hover:from-blue-600 hover:to-purple-600 transition-all transform hover:scale-105 shadow-lg"
                >
                  + Add Allergy
                </button>
              </div>

              {medicalHistory?.allergies?.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No allergies recorded</p>
              ) : (
                <div className="grid gap-4">
                  {medicalHistory?.allergies?.map((allergy) => (
                    <div key={allergy._id} className="bg-white rounded-xl p-6 border-2 border-red-200 hover:shadow-lg transition-all">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-gray-800">{allergy.allergen}</h3>
                          {allergy.reaction && (
                            <p className="text-gray-600 mt-1">Reaction: {allergy.reaction}</p>
                          )}
                          <div className="flex items-center gap-4 mt-2">
                            <span className={`px-3 py-1 rounded-lg text-sm font-bold ${
                              allergy.severity === 'severe' ? 'bg-red-100 text-red-700' :
                              allergy.severity === 'moderate' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-green-100 text-green-700'
                            }`}>
                              {allergy.severity}
                            </span>
                            {allergy.diagnosedDate && (
                              <span className="text-sm text-gray-500">
                                Diagnosed: {new Date(allergy.diagnosedDate).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => handleDelete(allergy._id, 'allergies')}
                          className="text-red-600 hover:text-red-700 p-2"
                        >
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Medications Tab */}
          {activeTab === 'medications' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">💊 Current Medications</h2>
                <button
                  onClick={() => openModal('medication')}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-bold hover:from-blue-600 hover:to-purple-600 transition-all transform hover:scale-105 shadow-lg"
                >
                  + Add Medication
                </button>
              </div>

              {medicalHistory?.currentMedications?.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No current medications</p>
              ) : (
                <div className="grid gap-4">
                  {medicalHistory?.currentMedications?.map((medication) => (
                    <div key={medication._id} className="bg-white rounded-xl p-6 border-2 border-purple-200 hover:shadow-lg transition-all">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-gray-800">{medication.medicationName}</h3>
                          <div className="grid grid-cols-2 gap-4 mt-3">
                            {medication.dosage && (
                              <div>
                                <p className="text-sm text-gray-500">Dosage</p>
                                <p className="font-semibold">{medication.dosage}</p>
                              </div>
                            )}
                            {medication.frequency && (
                              <div>
                                <p className="text-sm text-gray-500">Frequency</p>
                                <p className="font-semibold">{medication.frequency}</p>
                              </div>
                            )}
                            {medication.startDate && (
                              <div>
                                <p className="text-sm text-gray-500">Start Date</p>
                                <p className="font-semibold">{new Date(medication.startDate).toLocaleDateString()}</p>
                              </div>
                            )}
                            {medication.prescribedBy && (
                              <div>
                                <p className="text-sm text-gray-500">Prescribed By</p>
                                <p className="font-semibold">{medication.prescribedBy}</p>
                              </div>
                            )}
                          </div>
                          {medication.notes && (
                            <p className="text-gray-600 mt-3 italic">{medication.notes}</p>
                          )}
                        </div>
                        <button
                          onClick={() => handleDelete(medication._id, 'currentMedications')}
                          className="text-red-600 hover:text-red-700 p-2"
                        >
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Conditions Tab */}
          {activeTab === 'conditions' && (
            <div>
              <div className="mb-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold text-gray-800">🏥 Past Conditions</h2>
                  <button
                    onClick={() => openModal('pastCondition')}
                    className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-bold hover:from-blue-600 hover:to-purple-600 transition-all transform hover:scale-105 shadow-lg"
                  >
                    + Add Condition
                  </button>
                </div>

                {medicalHistory?.pastConditions?.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No past conditions recorded</p>
                ) : (
                  <div className="grid gap-4 mb-8">
                    {medicalHistory?.pastConditions?.map((condition) => (
                      <div key={condition._id} className="bg-white rounded-xl p-6 border-2 border-blue-200 hover:shadow-lg transition-all">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h3 className="text-lg font-bold text-gray-800">{condition.condition}</h3>
                            <div className="flex items-center gap-4 mt-2">
                              <span className={`px-3 py-1 rounded-lg text-sm font-bold ${
                                condition.status === 'resolved' ? 'bg-green-100 text-green-700' :
                                condition.status === 'ongoing' ? 'bg-yellow-100 text-yellow-700' :
                                'bg-blue-100 text-blue-700'
                              }`}>
                                {condition.status}
                              </span>
                              {condition.diagnosedDate && (
                                <span className="text-sm text-gray-500">
                                  {new Date(condition.diagnosedDate).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                            {condition.treatmentDetails && (
                              <p className="text-gray-600 mt-3">{condition.treatmentDetails}</p>
                            )}
                          </div>
                          <button
                            onClick={() => handleDelete(condition._id, 'pastConditions')}
                            className="text-red-600 hover:text-red-700 p-2"
                          >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold text-gray-800">🩺 Chronic Conditions</h2>
                  <button
                    onClick={() => openModal('chronicCondition')}
                    className="px-6 py-3 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-xl font-bold hover:from-green-600 hover:to-teal-600 transition-all transform hover:scale-105 shadow-lg"
                  >
                    + Add Chronic Condition
                  </button>
                </div>

                {medicalHistory?.chronicConditions?.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No chronic conditions recorded</p>
                ) : (
                  <div className="grid gap-4">
                    {medicalHistory?.chronicConditions?.map((condition) => (
                      <div key={condition._id} className="bg-white rounded-xl p-6 border-2 border-green-200 hover:shadow-lg transition-all">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h3 className="text-lg font-bold text-gray-800">{condition.condition}</h3>
                            {condition.diagnosedDate && (
                              <p className="text-sm text-gray-500 mt-1">
                                Diagnosed: {new Date(condition.diagnosedDate).toLocaleDateString()}
                              </p>
                            )}
                            {condition.currentTreatment && (
                              <p className="text-gray-600 mt-3">{condition.currentTreatment}</p>
                            )}
                          </div>
                          <button
                            onClick={() => handleDelete(condition._id, 'chronicConditions')}
                            className="text-red-600 hover:text-red-700 p-2"
                          >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

          {/* Surgeries Tab */}
          {activeTab === 'surgeries' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">⚕️ Surgeries</h2>
                <button
                  onClick={() => openModal('surgery')}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-bold hover:from-blue-600 hover:to-purple-600 transition-all transform hover:scale-105 shadow-lg"
                >
                  + Add Surgery
                </button>
              </div>

              {medicalHistory?.surgeries?.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No surgeries recorded</p>
              ) : (
                <div className="grid gap-4">
                  {medicalHistory?.surgeries?.map((surgery) => (
                    <div key={surgery._id} className="bg-white rounded-xl p-6 border-2 border-indigo-200 hover:shadow-lg transition-all">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-gray-800">{surgery.surgeryName}</h3>
                          <div className="grid grid-cols-2 gap-4 mt-3">
                            {surgery.surgeryDate && (
                              <div>
                                <p className="text-sm text-gray-500">Date</p>
                                <p className="font-semibold">{new Date(surgery.surgeryDate).toLocaleDateString()}</p>
                              </div>
                            )}
                            {surgery.hospital && (
                              <div>
                                <p className="text-sm text-gray-500">Hospital</p>
                                <p className="font-semibold">{surgery.hospital}</p>
                              </div>
                            )}
                            {surgery.surgeon && (
                              <div>
                                <p className="text-sm text-gray-500">Surgeon</p>
                                <p className="font-semibold">{surgery.surgeon}</p>
                              </div>
                            )}
                          </div>
                          {surgery.complications && (
                            <div className="mt-3">
                              <p className="text-sm text-gray-500">Complications</p>
                              <p className="text-gray-700">{surgery.complications}</p>
                            </div>
                          )}
                        </div>
                        <button
                          onClick={() => handleDelete(surgery._id, 'surgeries')}
                          className="text-red-600 hover:text-red-700 p-2"
                        >
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Family History Tab */}
          {activeTab === 'family' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">👨‍👩‍👧‍👦 Family History</h2>
                <button
                  onClick={() => openModal('familyHistory')}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-bold hover:from-blue-600 hover:to-purple-600 transition-all transform hover:scale-105 shadow-lg"
                >
                  + Add Family History
                </button>
              </div>

              {medicalHistory?.familyHistory?.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No family history recorded</p>
              ) : (
                <div className="grid gap-4">
                  {medicalHistory?.familyHistory?.map((history) => (
                    <div key={history._id} className="bg-white rounded-xl p-6 border-2 border-pink-200 hover:shadow-lg transition-all">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-3">
                            <span className="px-3 py-1 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-lg text-sm font-bold">
                              {history.relation}
                            </span>
                            <h3 className="text-lg font-bold text-gray-800">{history.condition}</h3>
                          </div>
                          {history.ageOfOnset && (
                            <p className="text-gray-600 mt-2">Age of onset: {history.ageOfOnset} years</p>
                          )}
                          {history.notes && (
                            <p className="text-gray-600 mt-2 italic">{history.notes}</p>
                          )}
                        </div>
                        <button
                          onClick={() => handleDelete(history._id, 'familyHistory')}
                          className="text-red-600 hover:text-red-700 p-2"
                        >
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Documents Tab */}
          {activeTab === 'documents' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">📄 Medical Documents</h2>
                <label className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-bold hover:from-blue-600 hover:to-purple-600 transition-all transform hover:scale-105 shadow-lg cursor-pointer">
                  + Upload Document
                  <input type="file" className="hidden" onChange={handleDocumentUpload} accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" />
                </label>
              </div>

              {medicalHistory?.documents?.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No documents uploaded</p>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {medicalHistory?.documents?.map((document) => (
                    <div key={document._id} className="bg-white rounded-xl p-6 border-2 border-gray-200 hover:shadow-lg transition-all">
                      <div className="flex items-start gap-4">
                        <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl">
                          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-800">{document.documentName}</h3>
                          <p className="text-sm text-gray-500 mt-1">{document.documentType}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            Uploaded: {new Date(document.uploadDate).toLocaleDateString()}
                          </p>
                          <div className="flex gap-2 mt-3">
                            <a
                              href={`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}${document.fileUrl}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-bold hover:bg-blue-200 transition"
                            >
                              View
                            </a>
                            <button
                              onClick={() => handleDelete(document._id, 'documents')}
                              className="px-4 py-2 bg-red-100 text-red-700 rounded-lg text-sm font-bold hover:bg-red-200 transition"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="backdrop-blur-xl bg-white/95 rounded-2xl shadow-2xl max-w-md w-full p-8 border border-white/20">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Add {modalType.replace(/([A-Z])/g, ' $1').trim()}
              </h3>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {modalType === 'allergy' && (
                <>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Allergen *</label>
                    <input
                      type="text"
                      required
                      value={formData.allergen || ''}
                      onChange={(e) => setFormData({ ...formData, allergen: e.target.value })}
                      className="w-full px-5 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Reaction</label>
                    <input
                      type="text"
                      value={formData.reaction || ''}
                      onChange={(e) => setFormData({ ...formData, reaction: e.target.value })}
                      className="w-full px-5 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Severity</label>
                    <select
                      value={formData.severity || 'moderate'}
                      onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                      className="w-full px-5 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400"
                    >
                      <option value="mild">Mild</option>
                      <option value="moderate">Moderate</option>
                      <option value="severe">Severe</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Diagnosed Date</label>
                    <input
                      type="date"
                      value={formData.diagnosedDate || ''}
                      onChange={(e) => setFormData({ ...formData, diagnosedDate: e.target.value })}
                      className="w-full px-5 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                </>
              )}

              {modalType === 'medication' && (
                <>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Medication Name *</label>
                    <input
                      type="text"
                      required
                      value={formData.medicationName || ''}
                      onChange={(e) => setFormData({ ...formData, medicationName: e.target.value })}
                      className="w-full px-5 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Dosage</label>
                    <input
                      type="text"
                      placeholder="e.g., 500mg"
                      value={formData.dosage || ''}
                      onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
                      className="w-full px-5 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Frequency</label>
                    <input
                      type="text"
                      placeholder="e.g., Twice daily"
                      value={formData.frequency || ''}
                      onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                      className="w-full px-5 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Prescribed By</label>
                    <input
                      type="text"
                      value={formData.prescribedBy || ''}
                      onChange={(e) => setFormData({ ...formData, prescribedBy: e.target.value })}
                      className="w-full px-5 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                </>
              )}

              {modalType === 'pastCondition' && (
                <>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Condition *</label>
                    <input
                      type="text"
                      required
                      value={formData.condition || ''}
                      onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                      className="w-full px-5 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Status</label>
                    <select
                      value={formData.status || 'resolved'}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-5 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400"
                    >
                      <option value="resolved">Resolved</option>
                      <option value="ongoing">Ongoing</option>
                      <option value="managed">Managed</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Treatment Details</label>
                    <textarea
                      value={formData.treatmentDetails || ''}
                      onChange={(e) => setFormData({ ...formData, treatmentDetails: e.target.value })}
                      className="w-full px-5 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400 h-20 resize-none"
                    />
                  </div>
                </>
              )}

              {modalType === 'chronicCondition' && (
                <>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Condition *</label>
                    <input
                      type="text"
                      required
                      value={formData.condition || ''}
                      onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                      className="w-full px-5 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Diagnosed Date</label>
                    <input
                      type="date"
                      value={formData.diagnosedDate || ''}
                      onChange={(e) => setFormData({ ...formData, diagnosedDate: e.target.value })}
                      className="w-full px-5 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Current Treatment</label>
                    <textarea
                      value={formData.currentTreatment || ''}
                      onChange={(e) => setFormData({ ...formData, currentTreatment: e.target.value })}
                      className="w-full px-5 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400 h-20 resize-none"
                    />
                  </div>
                </>
              )}

              {modalType === 'surgery' && (
                <>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Surgery Name *</label>
                    <input
                      type="text"
                      required
                      value={formData.surgeryName || ''}
                      onChange={(e) => setFormData({ ...formData, surgeryName: e.target.value })}
                      className="w-full px-5 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Surgery Date</label>
                    <input
                      type="date"
                      value={formData.surgeryDate || ''}
                      onChange={(e) => setFormData({ ...formData, surgeryDate: e.target.value })}
                      className="w-full px-5 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Hospital</label>
                    <input
                      type="text"
                      value={formData.hospital || ''}
                      onChange={(e) => setFormData({ ...formData, hospital: e.target.value })}
                      className="w-full px-5 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Surgeon</label>
                    <input
                      type="text"
                      value={formData.surgeon || ''}
                      onChange={(e) => setFormData({ ...formData, surgeon: e.target.value })}
                      className="w-full px-5 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                </>
              )}

              {modalType === 'familyHistory' && (
                <>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Relation *</label>
                    <select
                      required
                      value={formData.relation || ''}
                      onChange={(e) => setFormData({ ...formData, relation: e.target.value })}
                      className="w-full px-5 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400"
                    >
                      <option value="">Select Relation</option>
                      <option value="father">Father</option>
                      <option value="mother">Mother</option>
                      <option value="sibling">Sibling</option>
                      <option value="grandparent">Grandparent</option>
                      <option value="child">Child</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Condition *</label>
                    <input
                      type="text"
                      required
                      value={formData.condition || ''}
                      onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                      className="w-full px-5 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Age of Onset</label>
                    <input
                      type="number"
                      value={formData.ageOfOnset || ''}
                      onChange={(e) => setFormData({ ...formData, ageOfOnset: e.target.value })}
                      className="w-full px-5 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                </>
              )}

              <div className="flex gap-4 mt-6">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-xl font-bold hover:from-gray-600 hover:to-gray-700 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-bold hover:from-blue-600 hover:to-purple-600 transition-all"
                >
                  Add
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

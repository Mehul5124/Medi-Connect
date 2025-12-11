import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import * as chatApi from '../../utils/chatApi';

export default function PatientRecord() {
  const navigate = useNavigate();
  const { patientId } = useParams();
  const [record, setRecord] = useState(null);
  const [medicalHistory, setMedicalHistory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchPatientRecord();
  }, [patientId]);

  const fetchPatientRecord = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/doctor-records/patients/${patientId}`);
      setRecord(response.data.data.record);
      setMedicalHistory(response.data.data.medicalHistory);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching patient record:', error);
      toast.error('Failed to load patient record');
      setLoading(false);
    }
  };

  const handleStartChat = async () => {
    try {
      // Create or get existing chat room with this patient
      const response = await chatApi.getOrCreateChatRoom(patientId);
      const roomId = response.chatRoom._id;
      
      // Navigate to chat page with room ID
      navigate(`/chat/${roomId}`);
    } catch (error) {
      console.error('Error starting chat:', error);
      toast.error('Failed to start chat. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500"></div>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-gray-600">Patient record not found</p>
          <button
            onClick={() => navigate('/doctor/my-patients')}
            className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-lg"
          >
            Back to Patients
          </button>
        </div>
      </div>
    );
  }

  const patient = record.patient;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate('/doctor/my-patients')}
          className="group flex items-center text-blue-600 hover:text-blue-700 mb-4 transition-all duration-300"
        >
          <svg className="w-5 h-5 mr-2 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to My Patients
        </button>

        {/* Patient Header */}
        <div className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl p-8 mb-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-3xl">
                {patient.firstName[0]}{patient.lastName[0]}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">
                  {patient.firstName} {patient.lastName}
                </h1>
                <p className="text-gray-600 mt-1">{patient.email}</p>
                <p className="text-gray-600">{patient.phone}</p>
                <div className="flex gap-3 mt-3">
                  <span className="px-3 py-1 bg-red-100 text-red-700 rounded-lg font-bold">
                    {patient.bloodGroup || 'N/A'}
                  </span>
                  <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg font-bold">
                    {patient.gender || 'N/A'}
                  </span>
                  {patient.dateOfBirth && (
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-lg font-bold">
                      Age: {new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear()}
                    </span>
                  )}
                </div>
              </div>
            </div>
            
            {/* Quick Stats & Actions */}
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-3xl font-bold text-blue-600">{record.totalVisits}</p>
                  <p className="text-sm text-gray-600">Total Visits</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-green-600">{record.prescriptions?.length || 0}</p>
                  <p className="text-sm text-gray-600">Prescriptions</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-purple-600">{record.labTests?.length || 0}</p>
                  <p className="text-sm text-gray-600">Lab Tests</p>
                </div>
              </div>
              
              {/* Start Chat Button */}
              <button
                onClick={handleStartChat}
                className="w-full bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white px-6 py-3 rounded-xl font-bold transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                Start Chat
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="backdrop-blur-lg bg-white/90 rounded-xl shadow-lg p-2 mb-6">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'overview', label: '📊 Overview' },
              { id: 'appointments', label: '📅 Appointments' },
              { id: 'prescriptions', label: '💊 Prescriptions' },
              { id: 'lab-tests', label: '🧪 Lab Tests' },
              { id: 'diagnosis', label: '🩺 Diagnosis History' },
              { id: 'medical-history', label: '🏥 Medical History' },
              { id: 'notes', label: '📝 Doctor Notes' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 min-w-[140px] py-3 px-4 rounded-lg font-bold transition-all ${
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

        {/* Content */}
        <div className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl p-8">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Patient Overview</h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                {/* Patient Information */}
                <div className="bg-blue-50 rounded-xl p-6">
                  <h3 className="font-bold text-lg text-blue-900 mb-4">Patient Information</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">First Visit:</span>
                      <span className="font-semibold">{new Date(record.firstVisitDate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Last Visit:</span>
                      <span className="font-semibold">{new Date(record.lastVisitDate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Visits:</span>
                      <span className="font-semibold">{record.totalVisits}</span>
                    </div>
                    {patient.address && (
                      <div className="pt-2">
                        <span className="text-gray-600">Address:</span>
                        <p className="font-semibold mt-1">{patient.address}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Emergency Contact */}
                {patient.emergencyContact && (
                  <div className="bg-red-50 rounded-xl p-6">
                    <h3 className="font-bold text-lg text-red-900 mb-4">Emergency Contact</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Name:</span>
                        <span className="font-semibold">{patient.emergencyContact.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Relationship:</span>
                        <span className="font-semibold">{patient.emergencyContact.relationship}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Phone:</span>
                        <span className="font-semibold">{patient.emergencyContact.phone}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Alerts */}
              {record.alerts && record.alerts.length > 0 && (
                <div className="bg-yellow-50 border-2 border-yellow-300 rounded-xl p-6">
                  <h3 className="font-bold text-lg text-yellow-900 mb-4">⚠️ Active Alerts</h3>
                  <div className="space-y-3">
                    {record.alerts.map((alert, index) => (
                      <div key={index} className="bg-white rounded-lg p-4 border-l-4 border-yellow-500">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className={`px-2 py-1 rounded text-xs font-bold ${
                              alert.severity === 'critical' ? 'bg-red-100 text-red-700' :
                              alert.severity === 'high' ? 'bg-orange-100 text-orange-700' :
                              'bg-yellow-100 text-yellow-700'
                            }`}>
                              {alert.type}
                            </span>
                            <p className="mt-2 text-gray-800">{alert.message}</p>
                            <p className="text-xs text-gray-500 mt-1">
                              {new Date(alert.date).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Appointments Tab */}
          {activeTab === 'appointments' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Appointment History</h2>
              {record.appointments && record.appointments.length > 0 ? (
                <div className="space-y-4">
                  {record.appointments.map((apt, index) => (
                    <div key={index} className="bg-white border-2 border-blue-200 rounded-xl p-6">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-bold text-lg text-gray-800">{apt.reason}</h3>
                          <p className="text-gray-600 mt-1">{apt.notes}</p>
                          <p className="text-sm text-gray-500 mt-2">
                            {new Date(apt.date).toLocaleDateString()} • {new Date(apt.date).toLocaleTimeString()}
                          </p>
                        </div>
                        <span className={`px-3 py-1 rounded-lg font-bold ${
                          apt.status === 'completed' ? 'bg-green-100 text-green-700' :
                          apt.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {apt.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No appointments recorded</p>
              )}
            </div>
          )}

          {/* Prescriptions Tab */}
          {activeTab === 'prescriptions' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Prescription History</h2>
              {record.prescriptions && record.prescriptions.length > 0 ? (
                <div className="space-y-4">
                  {record.prescriptions.map((presc, index) => (
                    <div key={index} className="bg-white border-2 border-purple-200 rounded-xl p-6">
                      <div className="mb-4">
                        <h3 className="font-bold text-lg text-gray-800">{presc.diagnosis}</h3>
                        <p className="text-sm text-gray-500">{new Date(presc.date).toLocaleDateString()}</p>
                      </div>
                      <div className="grid md:grid-cols-2 gap-4">
                        {presc.medicines.map((med, idx) => (
                          <div key={idx} className="bg-purple-50 rounded-lg p-4">
                            <p className="font-bold text-purple-900">{med.name}</p>
                            <p className="text-sm text-gray-600 mt-1">Dosage: {med.dosage}</p>
                            <p className="text-sm text-gray-600">Frequency: {med.frequency}</p>
                            <p className="text-sm text-gray-600">Duration: {med.duration}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No prescriptions recorded</p>
              )}
            </div>
          )}

          {/* Lab Tests Tab */}
          {activeTab === 'lab-tests' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Lab Test History</h2>
              {record.labTests && record.labTests.length > 0 ? (
                <div className="space-y-4">
                  {record.labTests.map((test, index) => (
                    <div key={index} className="bg-white border-2 border-green-200 rounded-xl p-6">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-bold text-lg text-gray-800">{test.testName}</h3>
                          <p className="text-gray-600 mt-2">{test.results}</p>
                          <div className="flex gap-4 mt-3 text-sm text-gray-600">
                            <span>Ordered: {new Date(test.orderedDate).toLocaleDateString()}</span>
                            {test.reportDate && (
                              <span>Report: {new Date(test.reportDate).toLocaleDateString()}</span>
                            )}
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-lg font-bold ${
                          test.status === 'completed' ? 'bg-green-100 text-green-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {test.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No lab tests recorded</p>
              )}
            </div>
          )}

          {/* Diagnosis History Tab */}
          {activeTab === 'diagnosis' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Diagnosis History</h2>
              {record.diagnosisHistory && record.diagnosisHistory.length > 0 ? (
                <div className="space-y-4">
                  {record.diagnosisHistory.map((diag, index) => (
                    <div key={index} className="bg-white border-2 border-red-200 rounded-xl p-6">
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="font-bold text-lg text-gray-800">{diag.diagnosis}</h3>
                        <div className="flex gap-2">
                          <span className={`px-3 py-1 rounded-lg font-bold text-xs ${
                            diag.severity === 'critical' ? 'bg-red-100 text-red-700' :
                            diag.severity === 'severe' ? 'bg-orange-100 text-orange-700' :
                            diag.severity === 'moderate' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {diag.severity}
                          </span>
                          <span className={`px-3 py-1 rounded-lg font-bold text-xs ${
                            diag.status === 'resolved' ? 'bg-green-100 text-green-700' :
                            diag.status === 'active' ? 'bg-red-100 text-red-700' :
                            'bg-blue-100 text-blue-700'
                          }`}>
                            {diag.status}
                          </span>
                        </div>
                      </div>
                      <p className="text-gray-600 mb-2">{diag.treatment}</p>
                      {diag.notes && <p className="text-gray-500 italic">{diag.notes}</p>}
                      <p className="text-sm text-gray-500 mt-3">{new Date(diag.date).toLocaleDateString()}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No diagnosis history</p>
              )}
            </div>
          )}

          {/* Medical History Tab */}
          {activeTab === 'medical-history' && medicalHistory && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Patient's Medical History</h2>
              
              {/* Allergies */}
              {medicalHistory.allergies && medicalHistory.allergies.length > 0 && (
                <div>
                  <h3 className="font-bold text-lg text-red-900 mb-3">🤧 Allergies</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {medicalHistory.allergies.map((allergy, idx) => (
                      <div key={idx} className="bg-red-50 border-2 border-red-200 rounded-lg p-4">
                        <p className="font-bold text-red-900">{allergy.allergen}</p>
                        <p className="text-sm text-gray-600">Reaction: {allergy.reaction}</p>
                        <span className={`inline-block mt-2 px-2 py-1 rounded text-xs font-bold ${
                          allergy.severity === 'severe' ? 'bg-red-200 text-red-800' :
                          allergy.severity === 'moderate' ? 'bg-yellow-200 text-yellow-800' :
                          'bg-green-200 text-green-800'
                        }`}>
                          {allergy.severity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Current Medications */}
              {medicalHistory.currentMedications && medicalHistory.currentMedications.length > 0 && (
                <div>
                  <h3 className="font-bold text-lg text-purple-900 mb-3">💊 Current Medications</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {medicalHistory.currentMedications.map((med, idx) => (
                      <div key={idx} className="bg-purple-50 border-2 border-purple-200 rounded-lg p-4">
                        <p className="font-bold text-purple-900">{med.medicationName}</p>
                        <p className="text-sm text-gray-600">Dosage: {med.dosage}</p>
                        <p className="text-sm text-gray-600">Frequency: {med.frequency}</p>
                        <p className="text-sm text-gray-500 mt-2">Prescribed by: {med.prescribedBy}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Chronic Conditions */}
              {medicalHistory.chronicConditions && medicalHistory.chronicConditions.length > 0 && (
                <div>
                  <h3 className="font-bold text-lg text-orange-900 mb-3">🩺 Chronic Conditions</h3>
                  <div className="space-y-3">
                    {medicalHistory.chronicConditions.map((condition, idx) => (
                      <div key={idx} className="bg-orange-50 border-2 border-orange-200 rounded-lg p-4">
                        <p className="font-bold text-orange-900">{condition.condition}</p>
                        <p className="text-sm text-gray-600 mt-2">{condition.currentTreatment}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Doctor Notes Tab */}
          {activeTab === 'notes' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Doctor's Notes</h2>
              {record.doctorNotes && record.doctorNotes.length > 0 ? (
                <div className="space-y-4">
                  {record.doctorNotes.map((note, index) => (
                    <div key={index} className={`border-2 rounded-xl p-6 ${
                      note.important ? 'bg-yellow-50 border-yellow-300' : 'bg-white border-gray-200'
                    }`}>
                      <div className="flex justify-between items-start mb-2">
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded font-bold text-sm">
                          {note.category}
                        </span>
                        {note.important && (
                          <span className="px-3 py-1 bg-red-100 text-red-700 rounded font-bold text-sm">
                            ⚠️ Important
                          </span>
                        )}
                      </div>
                      <p className="text-gray-800 mt-3">{note.note}</p>
                      <p className="text-sm text-gray-500 mt-3">{new Date(note.date).toLocaleDateString()}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No notes yet</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

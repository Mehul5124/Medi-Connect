import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../../utils/api';
import { toast } from 'react-toastify';

const CreatePrescription = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const preSelectedPatient = location.state?.patientId || null;

  const [formData, setFormData] = useState({
    patient: preSelectedPatient || '',
    diagnosis: '',
    instructions: '',
    notes: '',
    digitalSignature: ''
  });

  const [medicines, setMedicines] = useState([
    { name: '', dosage: '', frequency: '', duration: '', instructions: '' }
  ]);

  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingPatients, setLoadingPatients] = useState(true);

  // Fetch patients
  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await api.get('/users/patients');
      setPatients(response.data.data?.patients || response.data.patients || []);
    } catch (error) {
      console.error('Error fetching patients:', error);
      toast.error('Failed to load patients');
    } finally {
      setLoadingPatients(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleMedicineChange = (index, field, value) => {
    const newMedicines = [...medicines];
    newMedicines[index][field] = value;
    setMedicines(newMedicines);
  };

  const addMedicine = () => {
    setMedicines([
      ...medicines,
      { name: '', dosage: '', frequency: '', duration: '', instructions: '' }
    ]);
  };

  const removeMedicine = (index) => {
    if (medicines.length === 1) {
      toast.warning('At least one medicine is required');
      return;
    }
    const newMedicines = medicines.filter((_, i) => i !== index);
    setMedicines(newMedicines);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.patient || !formData.diagnosis || !formData.digitalSignature) {
      toast.error('Please fill all required fields');
      return;
    }

    // Validate medicines
    const validMedicines = medicines.filter(
      (med) => med.name && med.dosage && med.frequency && med.duration
    );

    if (validMedicines.length === 0) {
      toast.error('Please add at least one complete medicine');
      return;
    }

    setLoading(true);

    try {
      const response = await api.post('/prescriptions', {
        ...formData,
        medicines: validMedicines
      });

      toast.success(response.data.message || 'Prescription created successfully');
      navigate('/doctor/prescriptions');
    } catch (error) {
      console.error('Error creating prescription:', error);
      toast.error(error.response?.data?.message || 'Failed to create prescription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6 relative overflow-hidden">
      {/* Animated Background Blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-32 left-1/2 w-96 h-96 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>

      <div className="max-w-4xl mx-auto relative z-10">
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
          <div className="backdrop-blur-lg bg-white/80 rounded-2xl shadow-xl p-6 border border-white/20">
            <div className="flex items-center gap-4 mb-3">
              <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-3 rounded-xl shadow-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Create Prescription
                </h1>
                <p className="text-gray-600 mt-1">Digital prescription with security features</p>
              </div>
            </div>
            <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-r-lg">
              <div className="flex items-start">
                <svg className="w-5 h-5 text-yellow-600 mt-0.5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <div>
                  <p className="text-sm font-semibold text-yellow-800">Important Security Notice</p>
                  <p className="text-sm text-yellow-700 mt-1">
                    Prescriptions are <strong>immutable</strong> once created. Please verify all details before submitting. To correct any mistakes, create a new prescription.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-2xl p-8 space-y-6 border border-white/20 animate-fade-in-up">
          {/* Patient Selection */}
          <div className="transform hover:scale-[1.01] transition-transform duration-200">
            <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
              <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Patient <span className="text-red-500">*</span>
            </label>
            <select
              name="patient"
              value={formData.patient}
              onChange={handleChange}
              required
              disabled={loadingPatients || preSelectedPatient}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all disabled:bg-gray-50 bg-white shadow-sm"
            >
              <option value="">
                {loadingPatients ? '🔄 Loading patients...' : '👤 Select Patient'}
              </option>
              {patients.map((patient) => (
                <option key={patient._id} value={patient._id}>
                  {patient.name} - {patient.email}
                </option>
              ))}
            </select>
          </div>

          {/* Diagnosis */}
          <div className="transform hover:scale-[1.01] transition-transform duration-200">
            <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
              <div className="p-1.5 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg mr-2">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              Diagnosis <span className="text-red-500 ml-1">*</span>
            </label>
            <textarea
              name="diagnosis"
              value={formData.diagnosis}
              onChange={handleChange}
              required
              rows="3"
              placeholder="Enter detailed diagnosis..."
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-purple-500/20 focus:border-purple-500 transition-all duration-200 resize-none backdrop-blur-sm bg-white/90 hover:border-purple-300"
            />
          </div>

          {/* Medicines Section */}
          <div className="backdrop-blur-lg bg-gradient-to-br from-white/90 to-blue-50/80 rounded-2xl p-6 border border-blue-200/50 shadow-lg">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent flex items-center">
                <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl mr-3">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                  </svg>
                </div>
                Medicines <span className="text-red-500 ml-1">*</span>
              </h3>
              <button
                type="button"
                onClick={addMedicine}
                className="flex items-center px-5 py-2.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 font-medium"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Medicine
              </button>
            </div>

            <div className="space-y-4">
              {medicines.map((medicine, index) => (
                <div
                  key={index}
                  className="relative backdrop-blur-md bg-white/80 rounded-xl border-2 border-gradient-to-r from-blue-200 to-purple-200 shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden group"
                >
                  {/* Gradient border effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 via-purple-400/20 to-pink-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                  
                  <div className="relative p-5">
                    {/* Medicine number badge */}
                    <div className="absolute -top-1 -left-1 w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg">
                      {index + 1}
                    </div>

                    {medicines.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMedicine(index)}
                        className="absolute top-3 right-3 p-2 bg-red-500/10 hover:bg-red-500 text-red-600 hover:text-white rounded-lg transition-all duration-200 group/btn"
                        title="Remove medicine"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      <div className="transform hover:scale-[1.02] transition-transform duration-200">
                        <label className="flex items-center text-sm font-medium text-gray-700 mb-1.5">
                          <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                          Medicine Name <span className="text-red-500 ml-1">*</span>
                        </label>
                        <input
                          type="text"
                          value={medicine.name}
                          onChange={(e) => handleMedicineChange(index, 'name', e.target.value)}
                          placeholder="e.g., Paracetamol"
                          required
                          className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/90 hover:border-blue-300"
                        />
                      </div>

                      <div className="transform hover:scale-[1.02] transition-transform duration-200">
                        <label className="flex items-center text-sm font-medium text-gray-700 mb-1.5">
                          <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                          Dosage <span className="text-red-500 ml-1">*</span>
                        </label>
                        <input
                          type="text"
                          value={medicine.dosage}
                          onChange={(e) => handleMedicineChange(index, 'dosage', e.target.value)}
                          placeholder="e.g., 500mg"
                          required
                          className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg focus:ring-4 focus:ring-purple-500/20 focus:border-purple-500 transition-all duration-200 bg-white/90 hover:border-purple-300"
                        />
                      </div>

                      <div className="transform hover:scale-[1.02] transition-transform duration-200">
                        <label className="flex items-center text-sm font-medium text-gray-700 mb-1.5">
                          <span className="w-2 h-2 bg-pink-500 rounded-full mr-2"></span>
                          Frequency <span className="text-red-500 ml-1">*</span>
                        </label>
                        <input
                          type="text"
                          value={medicine.frequency}
                          onChange={(e) => handleMedicineChange(index, 'frequency', e.target.value)}
                          placeholder="e.g., Twice daily"
                          required
                          className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg focus:ring-4 focus:ring-pink-500/20 focus:border-pink-500 transition-all duration-200 bg-white/90 hover:border-pink-300"
                        />
                      </div>

                      <div className="transform hover:scale-[1.02] transition-transform duration-200">
                        <label className="flex items-center text-sm font-medium text-gray-700 mb-1.5">
                          <span className="w-2 h-2 bg-indigo-500 rounded-full mr-2"></span>
                          Duration <span className="text-red-500 ml-1">*</span>
                        </label>
                        <input
                          type="text"
                          value={medicine.duration}
                          onChange={(e) => handleMedicineChange(index, 'duration', e.target.value)}
                          placeholder="e.g., 7 days"
                          required
                          className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200 bg-white/90 hover:border-indigo-300"
                        />
                      </div>

                      <div className="md:col-span-2 transform hover:scale-[1.01] transition-transform duration-200">
                        <label className="flex items-center text-sm font-medium text-gray-700 mb-1.5">
                          <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                          Additional Instructions
                        </label>
                        <input
                          type="text"
                          value={medicine.instructions}
                          onChange={(e) => handleMedicineChange(index, 'instructions', e.target.value)}
                          placeholder="e.g., Take after meals"
                          className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg focus:ring-4 focus:ring-green-500/20 focus:border-green-500 transition-all duration-200 bg-white/90 hover:border-green-300"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* General Instructions */}
          <div className="transform hover:scale-[1.01] transition-transform duration-200">
            <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
              <div className="p-1.5 bg-gradient-to-br from-green-500 to-teal-500 rounded-lg mr-2">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              General Instructions
            </label>
            <textarea
              name="instructions"
              value={formData.instructions}
              onChange={handleChange}
              rows="3"
              placeholder="General care instructions for the patient..."
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-green-500/20 focus:border-green-500 transition-all duration-200 resize-none backdrop-blur-sm bg-white/90 hover:border-green-300"
            />
          </div>

          {/* Additional Notes */}
          <div className="transform hover:scale-[1.01] transition-transform duration-200">
            <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
              <div className="p-1.5 bg-gradient-to-br from-indigo-500 to-blue-500 rounded-lg mr-2">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
              Additional Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows="2"
              placeholder="Any additional notes or observations..."
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200 resize-none backdrop-blur-sm bg-white/90 hover:border-indigo-300"
            />
          </div>

          {/* Digital Signature */}
          <div className="backdrop-blur-lg bg-gradient-to-br from-amber-50/80 to-yellow-50/80 rounded-2xl p-6 border-2 border-amber-200/50 shadow-lg transform hover:scale-[1.01] transition-transform duration-200">
            <label className="flex items-center text-sm font-bold text-gray-800 mb-3">
              <div className="p-2 bg-gradient-to-br from-amber-500 to-yellow-500 rounded-lg mr-2 shadow-md">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </div>
              Digital Signature <span className="text-red-500 ml-1">*</span>
            </label>
            <input
              type="text"
              name="digitalSignature"
              value={formData.digitalSignature}
              onChange={handleChange}
              required
              placeholder="Type your full name to sign"
              className="w-full px-4 py-3 border-2 border-amber-300 rounded-xl focus:ring-4 focus:ring-amber-500/20 focus:border-amber-500 transition-all duration-200 font-serif text-lg italic bg-white/90 hover:border-amber-400"
            />
            <div className="flex items-center mt-3 text-sm text-amber-700 bg-white/60 p-3 rounded-lg">
              <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <span className="font-medium">By typing your name, you are digitally signing this prescription</span>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-4 pt-6 border-t-2 border-gradient-to-r from-blue-200 to-purple-200">
            <button
              type="button"
              onClick={() => navigate('/doctor/dashboard')}
              className="flex-1 px-6 py-3.5 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 font-semibold shadow-md hover:shadow-lg transform hover:scale-[1.02] flex items-center justify-center group"
            >
              <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3.5 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white rounded-xl hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 transition-all duration-200 font-bold disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-[1.02] flex items-center justify-center group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating Prescription...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 mr-2 group-hover:rotate-12 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Create Prescription
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePrescription;

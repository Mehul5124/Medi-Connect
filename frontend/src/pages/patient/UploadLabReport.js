import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const UploadLabReport = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctors, setDoctors] = useState([]);
  const [files, setFiles] = useState([]);
  
  const [formData, setFormData] = useState({
    doctor: '',
    testName: '',
    testCategory: 'Other',
    testDate: '',
    testValue: '',
    testUnit: '',
    normalRange: '',
    patientNotes: ''
  });

  const testCategories = [
    'Blood Test',
    'Urine Test',
    'X-Ray',
    'MRI',
    'CT Scan',
    'Ultrasound',
    'ECG',
    'Other'
  ];

  useEffect(() => {
    fetchDoctorsWithAppointments();
  }, []);

  const fetchDoctorsWithAppointments = async () => {
    try {
      setLoadingDoctors(true);
      console.log('Fetching appointments to get doctors...');
      
      // Get all patient appointments
      const response = await api.get('/appointments/my-appointments');
      console.log('Appointments response:', response.data);
      
      const appointments = response.data.data?.appointments || response.data.data || response.data.appointments || [];
      console.log('Total appointments:', appointments.length);
      
      // Filter for completed or confirmed appointments and extract unique doctors
      const uniqueDoctors = [];
      const doctorIds = new Set();
      
      appointments.forEach(apt => {
        // Include completed and confirmed appointments
        if (apt.doctor && (apt.status === 'completed' || apt.status === 'confirmed' || apt.status === 'accepted')) {
          if (!doctorIds.has(apt.doctor._id)) {
            doctorIds.add(apt.doctor._id);
            uniqueDoctors.push(apt.doctor);
          }
        }
      });
      
      console.log('Unique doctors found:', uniqueDoctors.length);
      setDoctors(uniqueDoctors);
      
      if (uniqueDoctors.length === 0) {
        toast.info('You need to have at least one appointment with a doctor to upload lab reports.');
      }
    } catch (error) {
      console.error('Error fetching doctors:', error);
      console.error('Error details:', error.response?.data);
      toast.error(error.response?.data?.message || 'Failed to load doctors');
      setDoctors([]);
    } finally {
      setLoadingDoctors(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    
    if (selectedFiles.length > 5) {
      toast.error('Maximum 5 files allowed');
      return;
    }
    
    // Validate file types
    const invalidFiles = selectedFiles.filter(file => file.type !== 'application/pdf');
    if (invalidFiles.length > 0) {
      toast.error('Only PDF files are allowed');
      return;
    }
    
    // Validate file sizes (10MB each)
    const largeFiles = selectedFiles.filter(file => file.size > 10 * 1024 * 1024);
    if (largeFiles.length > 0) {
      toast.error('Each file must be less than 10MB');
      return;
    }
    
    setFiles(selectedFiles);
  };

  const removeFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (files.length === 0) {
      toast.error('Please select at least one PDF file');
      return;
    }
    
    try {
      setLoading(true);
      
      const submitData = new FormData();
      
      // Append all files
      files.forEach(file => {
        submitData.append('reportFiles', file);
      });
      
      // Append other data
      Object.keys(formData).forEach(key => {
        if (formData[key]) {
          submitData.append(key, formData[key]);
        }
      });
      
      await api.post('/lab-reports', submitData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      toast.success('Lab report uploaded successfully! 🎉');
      navigate('/patient/lab-reports');
    } catch (error) {
      console.error('Error uploading lab report:', error);
      toast.error(error.response?.data?.message || 'Failed to upload lab report');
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
            onClick={() => navigate('/patient/lab-reports')}
            className="group flex items-center text-blue-600 hover:text-blue-700 mb-4 transition-all duration-300"
          >
            <svg className="w-5 h-5 mr-2 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Lab Reports
          </button>
          
          <div className="backdrop-blur-lg bg-white/80 rounded-2xl shadow-xl p-6 border border-white/20">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl shadow-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Upload Lab Report
                </h1>
                <p className="text-gray-600 mt-1">Share your test results with your doctor</p>
              </div>
            </div>
          </div>
        </div>

        {/* Upload Form */}
        <form onSubmit={handleSubmit} className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-2xl p-8 space-y-6 border border-white/20 animate-fade-in-up">
          
          {/* Doctor Selection */}
          <div className="transform hover:scale-[1.01] transition-transform duration-200">
            <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
              <div className="p-1.5 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg mr-2">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              Select Doctor <span className="text-red-500 ml-1">*</span>
            </label>
            <select
              name="doctor"
              value={formData.doctor}
              onChange={handleChange}
              required
              disabled={loadingDoctors}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/90 hover:border-blue-300"
            >
              <option value="">
                {loadingDoctors ? '⏳ Loading doctors...' : '👨‍⚕️ Select a doctor'}
              </option>
              {doctors.map((doctor) => (
                <option key={doctor._id} value={doctor._id}>
                  Dr. {doctor.firstName} {doctor.lastName} - {doctor.specialization}
                </option>
              ))}
            </select>
            {doctors.length === 0 && !loadingDoctors && (
              <p className="text-sm text-amber-600 mt-2">
                ⚠️ No doctors found. You can only send reports to doctors you've had appointments with.
              </p>
            )}
          </div>

          {/* Test Name and Category */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="transform hover:scale-[1.01] transition-transform duration-200">
              <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                <div className="p-1.5 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg mr-2">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                Test Name <span className="text-red-500 ml-1">*</span>
              </label>
              <input
                type="text"
                name="testName"
                value={formData.testName}
                onChange={handleChange}
                required
                placeholder="e.g., Blood Sugar Test"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-purple-500/20 focus:border-purple-500 transition-all duration-200 bg-white/90 hover:border-purple-300"
              />
            </div>

            <div className="transform hover:scale-[1.01] transition-transform duration-200">
              <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                <div className="p-1.5 bg-gradient-to-br from-indigo-500 to-blue-500 rounded-lg mr-2">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                </div>
                Test Category
              </label>
              <select
                name="testCategory"
                value={formData.testCategory}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200 bg-white/90 hover:border-indigo-300"
              >
                {testCategories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Test Date */}
          <div className="transform hover:scale-[1.01] transition-transform duration-200">
            <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
              <div className="p-1.5 bg-gradient-to-br from-green-500 to-teal-500 rounded-lg mr-2">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              Test Date <span className="text-red-500 ml-1">*</span>
            </label>
            <input
              type="date"
              name="testDate"
              value={formData.testDate}
              onChange={handleChange}
              required
              max={format(new Date(), 'yyyy-MM-dd')}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-green-500/20 focus:border-green-500 transition-all duration-200 bg-white/90 hover:border-green-300"
            />
          </div>

          {/* Test Value (Optional - for trends) */}
          <div className="backdrop-blur-lg bg-gradient-to-br from-amber-50/80 to-yellow-50/80 rounded-2xl p-6 border-2 border-amber-200/50">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center">
              <div className="p-2 bg-gradient-to-br from-amber-500 to-yellow-500 rounded-lg mr-2">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              Test Value (Optional - For Tracking Trends) 📊
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Value</label>
                <input
                  type="number"
                  step="0.01"
                  name="testValue"
                  value={formData.testValue}
                  onChange={handleChange}
                  placeholder="e.g., 95.5"
                  className="w-full px-4 py-2 border-2 border-amber-200 rounded-lg focus:ring-4 focus:ring-amber-500/20 focus:border-amber-500 transition-all duration-200 bg-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
                <input
                  type="text"
                  name="testUnit"
                  value={formData.testUnit}
                  onChange={handleChange}
                  placeholder="e.g., mg/dL"
                  className="w-full px-4 py-2 border-2 border-amber-200 rounded-lg focus:ring-4 focus:ring-amber-500/20 focus:border-amber-500 transition-all duration-200 bg-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Normal Range</label>
                <input
                  type="text"
                  name="normalRange"
                  value={formData.normalRange}
                  onChange={handleChange}
                  placeholder="e.g., 70-100"
                  className="w-full px-4 py-2 border-2 border-amber-200 rounded-lg focus:ring-4 focus:ring-amber-500/20 focus:border-amber-500 transition-all duration-200 bg-white"
                />
              </div>
            </div>
            
            <p className="text-sm text-amber-700 mt-3 flex items-center">
              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              Enter numeric values to track trends over time
            </p>
          </div>

          {/* File Upload */}
          <div className="backdrop-blur-lg bg-gradient-to-br from-blue-50/80 to-purple-50/80 rounded-2xl p-6 border-2 border-blue-200/50">
            <label className="flex items-center text-sm font-bold text-gray-800 mb-3">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg mr-2">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              Upload Report Files <span className="text-red-500 ml-1">*</span>
            </label>
            
            <input
              type="file"
              multiple
              accept="application/pdf"
              onChange={handleFileChange}
              className="hidden"
              id="file-upload"
            />
            
            <label
              htmlFor="file-upload"
              className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-blue-300 rounded-xl cursor-pointer bg-white/60 hover:bg-white/80 transition-all duration-200 group"
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <svg className="w-10 h-10 mb-3 text-blue-500 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="mb-2 text-sm text-gray-600">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500">PDF files only (Max 5 files, 10MB each)</p>
              </div>
            </label>

            {/* Display selected files */}
            {files.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-sm font-semibold text-gray-700">Selected Files:</p>
                {files.map((file, index) => (
                  <div key={index} className="flex items-center justify-between bg-white p-3 rounded-lg border border-blue-200">
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                      </svg>
                      <span className="text-sm text-gray-700">{file.name}</span>
                      <span className="text-xs text-gray-500">({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Patient Notes */}
          <div className="transform hover:scale-[1.01] transition-transform duration-200">
            <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
              <div className="p-1.5 bg-gradient-to-br from-pink-500 to-rose-500 rounded-lg mr-2">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                </svg>
              </div>
              Additional Notes (Optional)
            </label>
            <textarea
              name="patientNotes"
              value={formData.patientNotes}
              onChange={handleChange}
              rows="3"
              placeholder="Any symptoms, concerns, or additional information..."
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-pink-500/20 focus:border-pink-500 transition-all duration-200 resize-none bg-white/90 hover:border-pink-300"
            />
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-4 pt-6 border-t-2 border-gradient-to-r from-blue-200 to-purple-200">
            <button
              type="button"
              onClick={() => navigate('/patient/lab-reports')}
              className="flex-1 px-6 py-3.5 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 font-semibold shadow-md hover:shadow-lg transform hover:scale-[1.02] flex items-center justify-center group"
            >
              <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || doctors.length === 0}
              className="flex-1 px-6 py-3.5 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white rounded-xl hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 transition-all duration-200 font-bold disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-[1.02] flex items-center justify-center group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Uploading...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 mr-2 group-hover:translate-y-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  Upload Report
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadLabReport;

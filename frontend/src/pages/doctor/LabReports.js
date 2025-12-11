import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const DoctorLabReports = () => {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewData, setReviewData] = useState({
    doctorNotes: '',
    recommendations: '',
    status: 'reviewed_normal'
  });
  const [submittingReview, setSubmittingReview] = useState(false);
  
  const [filters, setFilters] = useState({
    status: '',
    search: '',
    page: 1,
    limit: 20
  });
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    fetchReports();
  }, [filters]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.search) params.append('search', filters.search);
      params.append('page', filters.page);
      params.append('limit', filters.limit);
      
      const response = await api.get(`/lab-reports/doctor/reports?${params}`);
      const data = response.data.data || response.data;
      setReports(data.labReports || []);
      setStats(data.stats || {});
      setPagination(data.pagination || {});
    } catch (error) {
      console.error('Error fetching reports:', error);
      toast.error('Failed to load lab reports');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (reportId) => {
    try {
      const response = await api.get(`/lab-reports/${reportId}`);
      const report = response.data.data?.labReport || response.data.labReport;
      setSelectedReport(report);
      setShowReviewModal(true);
      
      // Prefill review data if already reviewed
      if (report.doctorNotes || report.recommendations) {
        setReviewData({
          doctorNotes: report.doctorNotes || '',
          recommendations: report.recommendations || '',
          status: report.status
        });
      } else {
        setReviewData({
          doctorNotes: '',
          recommendations: '',
          status: 'reviewed_normal'
        });
      }
      
      // Refresh list after viewing (status might change to under_review)
      setTimeout(() => fetchReports(), 1000);
    } catch (error) {
      console.error('Error fetching report:', error);
      toast.error('Failed to load report details');
    }
  };

  const handleSubmitReview = async () => {
    if (!reviewData.doctorNotes.trim()) {
      toast.error('Please add doctor notes');
      return;
    }
    
    try {
      setSubmittingReview(true);
      await api.put(`/lab-reports/${selectedReport._id}/review`, reviewData);
      toast.success('✅ Review submitted successfully!');
      setShowReviewModal(false);
      fetchReports();
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDownloadFile = async (reportId, fileIndex, fileName) => {
    try {
      const response = await api.get(`/lab-reports/${reportId}/download/${fileIndex}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('📥 File downloaded!');
    } catch (error) {
      console.error('Error downloading file:', error);
      toast.error('Failed to download file');
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      uploaded: 'bg-blue-100 text-blue-700 border-blue-300',
      under_review: 'bg-yellow-100 text-yellow-700 border-yellow-300',
      reviewed_normal: 'bg-green-100 text-green-700 border-green-300',
      needs_attention: 'bg-red-100 text-red-700 border-red-300',
      follow_up_required: 'bg-purple-100 text-purple-700 border-purple-300'
    };
    
    const icons = {
      uploaded: '📤',
      under_review: '👀',
      reviewed_normal: '✅',
      needs_attention: '⚠️',
      follow_up_required: '🔔'
    };
    
    const labels = {
      uploaded: 'New',
      under_review: 'Under Review',
      reviewed_normal: 'Normal',
      needs_attention: 'Needs Attention',
      follow_up_required: 'Follow-up Required'
    };
    
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold border-2 ${styles[status]} inline-flex items-center gap-1`}>
        <span>{icons[status]}</span>
        {labels[status]}
      </span>
    );
  };

  const handlePageChange = (newPage) => {
    setFilters({ ...filters, page: newPage });
  };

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
          animation: fadeIn 0.6s ease-out forwards;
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

          <div className="backdrop-blur-lg bg-white/80 rounded-2xl shadow-xl p-6 border border-white/20">
            <div className="flex items-center gap-4 mb-6">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl shadow-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Patient Lab Reports
                </h1>
                <p className="text-gray-600 mt-1">Review and provide feedback on lab test results</p>
              </div>
            </div>

            {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl border-2 border-blue-200">
              <div className="text-2xl font-bold text-blue-700">{stats.total || 0}</div>
              <div className="text-xs text-blue-600 font-semibold mt-1">Total Reports</div>
            </div>
            <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-4 rounded-xl border-2 border-yellow-200">
              <div className="text-2xl font-bold text-yellow-700">{stats.uploaded || 0}</div>
              <div className="text-xs text-yellow-600 font-semibold mt-1">📤 New</div>
            </div>
            <div className="bg-gradient-to-br from-amber-50 to-amber-100 p-4 rounded-xl border-2 border-amber-200">
              <div className="text-2xl font-bold text-amber-700">{stats.underReview || 0}</div>
              <div className="text-xs text-amber-600 font-semibold mt-1">👀 Under Review</div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl border-2 border-green-200">
              <div className="text-2xl font-bold text-green-700">{stats.reviewed || 0}</div>
              <div className="text-xs text-green-600 font-semibold mt-1">✅ Normal</div>
            </div>
            <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 rounded-xl border-2 border-red-200">
              <div className="text-2xl font-bold text-red-700">{stats.needsAttention || 0}</div>
              <div className="text-xs text-red-600 font-semibold mt-1">⚠️ Attention</div>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-xl border-2 border-purple-200">
              <div className="text-2xl font-bold text-purple-700">{stats.followUp || 0}</div>
              <div className="text-xs text-purple-600 font-semibold mt-1">🔔 Follow-up</div>
            </div>
          </div>
        </div>
      </div>

        {/* Filters */}
        <div className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl p-6 mb-6 border border-white/20 animate-fade-in-up">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                Filter by Status
              </label>
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
                className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white"
              >
                <option value="">All Status</option>
                <option value="uploaded">📤 New (Not Reviewed)</option>
                <option value="under_review">👀 Under Review</option>
                <option value="reviewed_normal">✅ Normal</option>
                <option value="needs_attention">⚠️ Needs Attention</option>
                <option value="follow_up_required">🔔 Follow-up Required</option>
              </select>
            </div>
            
            <div>
              <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                <svg className="w-4 h-4 mr-2 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Search
              </label>
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
                placeholder="Patient name or test name..."
                className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-purple-500/20 focus:border-purple-500 transition-all duration-200 bg-white"
              />
            </div>
            
            <div className="flex items-end">
              <button
                onClick={() => setFilters({ status: '', search: '', page: 1, limit: 20 })}
                className="w-full px-4 py-2.5 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 font-semibold flex items-center justify-center gap-2 group"
              >
                <svg className="w-5 h-5 group-hover:rotate-180 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Clear Filters
              </button>
            </div>
          </div>
        </div>

        {/* Reports List */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mb-4"></div>
              <p className="text-gray-600 font-medium">Loading lab reports...</p>
            </div>
          </div>
        ) : reports.length === 0 ? (
          <div className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl p-12 text-center border border-white/20 animate-fade-in-up">
            <div className="inline-block p-6 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full mb-4">
              <svg className="w-20 h-20 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No Lab Reports Found</h3>
            <p className="text-gray-600">
              {filters.status || filters.search 
                ? 'Try adjusting your filters'
                : 'No patients have uploaded lab reports yet'}
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 animate-fade-in-up mb-6">
              {reports.map((report) => (
                <div
                  key={report._id}
                  className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl p-6 border border-white/20 hover:shadow-2xl transition-all duration-300 hover:scale-[1.01] group"
                >
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* Left: Report Info */}
                    <div className="flex-1 space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg">
                              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                              </svg>
                            </div>
                            <div>
                              <h3 className="font-bold text-gray-800 text-lg">{report.testName}</h3>
                              <p className="text-xs text-gray-500">{report.testCategory}</p>
                            </div>
                          </div>
                        </div>
                        {getStatusBadge(report.status)}
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                        <div>
                          <div className="flex items-center text-gray-600 mb-1">
                            <svg className="w-4 h-4 mr-1 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            <span className="font-semibold">Patient</span>
                          </div>
                          <p className="text-gray-800 font-medium truncate">
                            {report.patient?.firstName} {report.patient?.lastName}
                          </p>
                        </div>

                        <div>
                          <div className="flex items-center text-gray-600 mb-1">
                            <svg className="w-4 h-4 mr-1 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span className="font-semibold">Test Date</span>
                          </div>
                          <p className="text-gray-800 font-medium">
                            {format(new Date(report.testDate), 'MMM dd, yyyy')}
                          </p>
                        </div>

                        <div>
                          <div className="flex items-center text-gray-600 mb-1">
                            <svg className="w-4 h-4 mr-1 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                            </svg>
                            <span className="font-semibold">Files</span>
                          </div>
                          <p className="text-gray-800 font-medium">
                            {report.reportFiles?.length || 0} PDF(s)
                          </p>
                        </div>

                        <div>
                          <div className="flex items-center text-gray-600 mb-1">
                            <svg className="w-4 h-4 mr-1 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="font-semibold">Uploaded</span>
                          </div>
                          <p className="text-gray-800 font-medium">
                            {format(new Date(report.createdAt), 'MMM dd, yyyy')}
                          </p>
                        </div>
                      </div>

                      {report.testValue && (
                        <div className="bg-gradient-to-br from-amber-50 to-yellow-50 p-3 rounded-lg border border-amber-200 inline-block">
                          <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                            <span className="font-bold text-amber-700">
                              Value: {report.testValue} {report.testUnit}
                            </span>
                            {report.normalRange && (
                              <span className="text-xs text-amber-600">
                                (Normal: {report.normalRange})
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Right: Action Button */}
                    <div className="flex items-center">
                      <button
                        onClick={() => handleViewDetails(report._id)}
                        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 font-bold shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center gap-2 group whitespace-nowrap"
                      >
                        <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        Review Report
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl p-4 border border-white/20 flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} reports
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handlePageChange(filters.page - 1)}
                    disabled={filters.page === 1}
                    className="px-4 py-2 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-semibold"
                  >
                    Previous
                  </button>
                  <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg font-semibold">
                    Page {pagination.page} of {pagination.pages}
                  </span>
                  <button
                    onClick={() => handlePageChange(filters.page + 1)}
                    disabled={filters.page === pagination.pages}
                    className="px-4 py-2 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-semibold"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Review Modal */}
      {showReviewModal && selectedReport && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[95vh] overflow-y-auto animate-scale-in my-4">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 rounded-t-2xl text-white sticky top-0 z-10">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">{selectedReport.testName}</h2>
                  <p className="text-blue-100 mt-1">
                    Patient: {selectedReport.patient?.firstName} {selectedReport.patient?.lastName} • 
                    Test Date: {format(new Date(selectedReport.testDate), 'MMM dd, yyyy')}
                  </p>
                </div>
                <button
                  onClick={() => setShowReviewModal(false)}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              {/* Current Status */}
              <div>
                <label className="text-sm font-semibold text-gray-600 mb-2 block">Current Status</label>
                {getStatusBadge(selectedReport.status)}
              </div>

              {/* Report Files */}
              <div>
                <label className="text-sm font-semibold text-gray-600 mb-3 block">
                  Report Files ({selectedReport.reportFiles?.length || 0})
                </label>
                <div className="space-y-2">
                  {selectedReport.reportFiles?.map((file, index) => (
                    <div key={index} className="flex items-center justify-between bg-gradient-to-r from-gray-50 to-blue-50 p-4 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors group">
                      <div className="flex items-center gap-3">
                        <svg className="w-8 h-8 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                        </svg>
                        <div>
                          <p className="font-medium text-gray-800">{file.fileName}</p>
                          <p className="text-xs text-gray-500">
                            {(file.fileSize / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDownloadFile(selectedReport._id, index, file.fileName)}
                        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        Download
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Test Value */}
              {selectedReport.testValue && (
                <div className="bg-gradient-to-br from-amber-50 to-yellow-50 p-4 rounded-xl border-2 border-amber-200">
                  <label className="text-sm font-semibold text-amber-700 mb-2 block">Test Value</label>
                  <p className="text-2xl font-bold text-amber-800">
                    {selectedReport.testValue} {selectedReport.testUnit}
                  </p>
                  {selectedReport.normalRange && (
                    <p className="text-sm text-amber-600 mt-1">
                      Normal Range: {selectedReport.normalRange}
                    </p>
                  )}
                </div>
              )}

              {/* Review Form */}
              <div className="bg-gradient-to-br from-blue-50 to-purple-50 p-6 rounded-2xl border-2 border-blue-200 space-y-4">
                <h3 className="font-bold text-gray-800 text-lg flex items-center">
                  <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg mr-2">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </div>
                  Your Review
                </h3>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Doctor's Notes <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={reviewData.doctorNotes}
                    onChange={(e) => setReviewData({ ...reviewData, doctorNotes: e.target.value })}
                    rows="4"
                    placeholder="Enter your clinical observations and analysis..."
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 resize-none bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Recommendations
                  </label>
                  <textarea
                    value={reviewData.recommendations}
                    onChange={(e) => setReviewData({ ...reviewData, recommendations: e.target.value })}
                    rows="3"
                    placeholder="Treatment recommendations, follow-up actions, etc..."
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-purple-500/20 focus:border-purple-500 transition-all duration-200 resize-none bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Review Status <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setReviewData({ ...reviewData, status: 'reviewed_normal' })}
                      className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                        reviewData.status === 'reviewed_normal'
                          ? 'bg-green-100 border-green-500 ring-4 ring-green-500/20'
                          : 'bg-white border-gray-200 hover:border-green-300'
                      }`}
                    >
                      <div className="text-2xl mb-1">✅</div>
                      <div className="font-bold text-gray-800">Normal</div>
                      <div className="text-xs text-gray-600">Results are within normal range</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setReviewData({ ...reviewData, status: 'needs_attention' })}
                      className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                        reviewData.status === 'needs_attention'
                          ? 'bg-red-100 border-red-500 ring-4 ring-red-500/20'
                          : 'bg-white border-gray-200 hover:border-red-300'
                      }`}
                    >
                      <div className="text-2xl mb-1">⚠️</div>
                      <div className="font-bold text-gray-800">Needs Attention</div>
                      <div className="text-xs text-gray-600">Abnormal results require action</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setReviewData({ ...reviewData, status: 'follow_up_required' })}
                      className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                        reviewData.status === 'follow_up_required'
                          ? 'bg-purple-100 border-purple-500 ring-4 ring-purple-500/20'
                          : 'bg-white border-gray-200 hover:border-purple-300'
                      }`}
                    >
                      <div className="text-2xl mb-1">🔔</div>
                      <div className="font-bold text-gray-800">Follow-up Required</div>
                      <div className="text-xs text-gray-600">Schedule additional tests or appointment</div>
                    </button>
                  </div>
                </div>
              </div>

              {/* Existing Review Display */}
              {selectedReport.reviewedBy && selectedReport.reviewedBy._id !== JSON.parse(localStorage.getItem('user'))?._id && (
                <div className="bg-amber-50 border-2 border-amber-300 p-4 rounded-xl">
                  <p className="text-sm text-amber-700">
                    ⚠️ This report was already reviewed by Dr. {selectedReport.reviewedBy.firstName} {selectedReport.reviewedBy.lastName} on{' '}
                    {format(new Date(selectedReport.reviewedAt), 'MMM dd, yyyy HH:mm')}
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-6 bg-gray-50 rounded-b-2xl flex gap-3 sticky bottom-0">
              <button
                onClick={() => setShowReviewModal(false)}
                className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-100 hover:border-gray-400 transition-all duration-200 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitReview}
                disabled={submittingReview || !reviewData.doctorNotes.trim()}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 font-bold disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                {submittingReview ? (
                  <>
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Submitting...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Submit Review
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorLabReports;

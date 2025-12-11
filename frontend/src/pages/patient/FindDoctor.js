// Find Doctor Page
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { toast } from 'react-toastify';

export default function FindDoctor() {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    specialization: 'all',
    minFee: '',
    maxFee: '',
    sortBy: 'createdAt'
  });
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  const specializations = [
    'All Specializations',
    'Cardiology',
    'Dermatology',
    'Neurology',
    'Orthopedics',
    'Pediatrics',
    'Psychiatry',
    'General Medicine',
    'ENT',
    'Ophthalmology',
    'Gynecology',
    'Dentistry'
  ];

  useEffect(() => {
    fetchDoctors();
  }, [filters, pagination.page]);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: pagination.page,
        limit: 12,
        ...(filters.search && { search: filters.search }),
        ...(filters.specialization !== 'all' && { specialization: filters.specialization }),
        ...(filters.minFee && { minFee: filters.minFee }),
        ...(filters.maxFee && { maxFee: filters.maxFee }),
        sortBy: filters.sortBy
      });

      const response = await api.get(`/users/doctors?${params}`);
      setDoctors(response.data.data);
      setPagination(response.data.pagination);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching doctors:', error);
      toast.error('Failed to load doctors');
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchDoctors();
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
            <div className="flex items-center gap-4">
              <div className="p-4 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">Find a Doctor</h1>
                <p className="text-gray-600 font-medium">🏥 Search from {pagination.total} verified doctors</p>
              </div>
            </div>
          </div>
        </div>

      {/* Search & Filters */}
      <div className="mb-8 backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl p-6 border border-white/20 animate-fade-in-up">
        <form onSubmit={handleSearch} className="space-y-6">
          {/* Search Bar */}
          <div className="flex gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="🔍 Search by name, specialization, or qualification..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="w-full px-6 py-4 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-blue-400 font-medium transition-all duration-300 bg-white/80"
              />
            </div>
            <button
              type="submit"
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-4 rounded-xl font-bold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Search
            </button>
          </div>

          {/* Filters Row */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Specialization */}
            <select
              value={filters.specialization}
              onChange={(e) => handleFilterChange('specialization', e.target.value)}
              className="px-5 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-blue-400 font-medium transition-all duration-300 bg-white/80"
            >
              {specializations.map((spec) => (
                <option key={spec} value={spec === 'All Specializations' ? 'all' : spec}>
                  {spec}
                </option>
              ))}
            </select>

            {/* Min Fee */}
            <input
              type="number"
              placeholder="₹ Min Fee"
              value={filters.minFee}
              onChange={(e) => handleFilterChange('minFee', e.target.value)}
              className="px-5 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-blue-400 font-medium transition-all duration-300 bg-white/80"
            />

            {/* Max Fee */}
            <input
              type="number"
              placeholder="₹ Max Fee"
              value={filters.maxFee}
              onChange={(e) => handleFilterChange('maxFee', e.target.value)}
              className="px-5 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-blue-400 font-medium transition-all duration-300 bg-white/80"
            />

            {/* Sort By */}
            <select
              value={filters.sortBy}
              onChange={(e) => handleFilterChange('sortBy', e.target.value)}
              className="px-5 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-blue-400 font-medium transition-all duration-300 bg-white/80"
            >
              <option value="createdAt">🆕 Newest First</option>
              <option value="experience">👨‍⚕️ Most Experienced</option>
              <option value="fee-low">💰 Fee: Low to High</option>
              <option value="fee-high">💎 Fee: High to Low</option>
              <option value="rating">⭐ Highest Rated</option>
            </select>
          </div>
        </form>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading doctors...</p>
          </div>
        ) : doctors.length === 0 ? (
          <div className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl p-12 text-center border border-white/20 animate-fade-in-up">
            <div className="inline-block p-6 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full mb-4">
              <svg className="w-20 h-20 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No Doctors Found</h3>
            <p className="text-gray-600">Try adjusting your filters or search criteria</p>
          </div>
        ) : (
          <>
            {/* Doctor Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {doctors.map((doctor) => (
                <div
                  key={doctor._id}
                  className="backdrop-blur-lg bg-white/90 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 cursor-pointer overflow-hidden border border-white/20 transform hover:scale-[1.02] animate-fade-in-up"
                  onClick={() => navigate(`/patient/doctor/${doctor._id}`)}
                >
                  {/* Doctor Header */}
                  <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 p-6 text-white">
                    <div className="flex items-center mb-4">
                      <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center text-transparent bg-clip-text bg-gradient-to-br from-blue-600 to-purple-600 text-3xl font-bold shadow-lg">
                        {doctor.firstName?.charAt(0) || 'D'}
                      </div>
                      <div className="ml-4">
                        <h3 className="text-xl font-bold drop-shadow-md">Dr. {doctor.firstName} {doctor.lastName}</h3>
                        <p className="text-white/90 text-sm font-medium">🩺 {doctor.specialization || 'General'}</p>
                      </div>
                    </div>
                    
                    {/* Rating */}
                    <div className="flex items-center">
                      <div className="flex items-center bg-yellow-400 text-gray-800 px-3 py-1.5 rounded-lg shadow-md">
                        <span className="text-sm font-bold mr-1">⭐</span>
                        <span className="text-sm font-bold">{doctor.rating || '0.0'}</span>
                      </div>
                      <span className="ml-3 text-sm text-white/90 font-medium">
                        ({doctor.totalReviews || 0} reviews)
                      </span>
                    </div>
                  </div>

                  {/* Doctor Info */}
                  <div className="p-6">
                    <div className="space-y-3 mb-5">
                      <div className="flex items-center text-gray-700 p-3 bg-blue-50 rounded-xl">
                        <div className="p-2 bg-blue-500 rounded-lg mr-3">
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                          </svg>
                        </div>
                        <span className="text-sm font-bold text-gray-800">{doctor.qualification || 'MBBS'}</span>
                      </div>

                      <div className="flex items-center text-gray-700 p-3 bg-green-50 rounded-xl">
                        <div className="p-2 bg-green-500 rounded-lg mr-3">
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <span className="text-sm font-bold text-gray-800">{doctor.experience || 0} years experience</span>
                      </div>

                      <div className="flex items-center text-gray-700 p-3 bg-purple-50 rounded-xl">
                        <div className="p-2 bg-purple-500 rounded-lg mr-3">
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <span className="text-base font-bold text-green-600">₹{doctor.consultationFee || 500}</span>
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/patient/doctor/${doctor._id}`);
                      }}
                      className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 rounded-xl font-bold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                    >
                      View Profile & Book
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex justify-center items-center gap-4">
                <button
                  onClick={() => setPagination(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                  disabled={pagination.page === 1}
                  className="px-6 py-3 backdrop-blur-sm bg-white/90 border-2 border-blue-200 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-50 font-bold transition-all duration-300 transform hover:scale-105 shadow-md disabled:hover:scale-100"
                >
                  ← Previous
                </button>
                
                <span className="px-6 py-3 backdrop-blur-lg bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-bold shadow-lg">
                  Page {pagination.page} of {pagination.pages}
                </span>

                <button
                  onClick={() => setPagination(prev => ({ ...prev, page: Math.min(prev.pages, prev.page + 1) }))}
                  disabled={pagination.page === pagination.pages}
                  className="px-6 py-3 backdrop-blur-sm bg-white/90 border-2 border-blue-200 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-50 font-bold transition-all duration-300 transform hover:scale-105 shadow-md disabled:hover:scale-100"
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
      </div>
    </div>
  );
}

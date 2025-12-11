import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:5000/api';

const MedicalNews = () => {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedNews, setSelectedNews] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const categories = [
    { id: 'all', name: 'All News', icon: '📰' },
    { id: 'general', name: 'General', icon: '🏥' },
    { id: 'covid', name: 'COVID-19', icon: '🦠' },
    { id: 'research', name: 'Research', icon: '🔬' },
    { id: 'technology', name: 'Technology', icon: '💻' },
    { id: 'wellness', name: 'Wellness', icon: '🧘' },
    { id: 'disease', name: 'Diseases', icon: '🩺' },
    { id: 'vaccination', name: 'Vaccination', icon: '💉' }
  ];

  useEffect(() => {
    fetchNews();
  }, [selectedCategory, currentPage, searchQuery]);

  const fetchNews = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 12,
        category: selectedCategory,
        search: searchQuery
      };

      const response = await axios.get(`${API_URL}/news`, { params });
      
      if (response.data.success) {
        setNews(response.data.data);
        setTotalPages(response.data.pagination.totalPages);
      }
    } catch (error) {
      console.error('Error fetching news:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchNews();
  };

  const handleNewsClick = (newsItem) => {
    setSelectedNews(newsItem);
    setShowModal(true);
    
    // Increment view count
    axios.get(`${API_URL}/news/${newsItem._id}`).catch(err => console.error(err));
  };

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      await fetchNews();
    } catch (error) {
      console.error('Error refreshing news:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const truncateText = (text, maxLength) => {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Back to Dashboard Button */}
      <div className="max-w-7xl mx-auto px-4 pt-6 pb-4">
        <button
          onClick={() => navigate(user?.role === 'doctor' ? '/doctor/dashboard' : '/patient/dashboard')}
          className="flex items-center gap-2 text-primary-600 hover:text-primary-700 font-semibold transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Dashboard
        </button>
      </div>

      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 mb-8">
        <div className="bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-2xl shadow-xl p-8 mb-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3">
                <span className="text-4xl">📰</span>
                Medical News & Updates
              </h1>
              <p className="text-primary-100 text-lg">
                Stay informed with the latest healthcare news and medical breakthroughs
              </p>
            </div>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="bg-white text-primary-600 px-6 py-3 rounded-lg font-semibold hover:bg-primary-50 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-md"
            >
              <svg 
                className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-3 max-w-2xl mx-auto mb-6">
          <div className="relative flex-1">
            <svg className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search medical news..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-12 py-3 rounded-lg border border-gray-300 text-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            )}
          </div>
          <button 
            type="submit" 
            className="px-8 py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 hover:shadow-md transition-all"
          >
            Search
          </button>
        </form>
      </div>

      {/* Category Filter */}
      <div className="max-w-7xl mx-auto px-4 mb-8">
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => {
                setSelectedCategory(category.id);
                setCurrentPage(1);
              }}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold whitespace-nowrap transition-all ${
                selectedCategory === category.id
                  ? 'bg-primary-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-primary-50 border border-gray-200'
              }`}
            >
              <span className="text-xl">{category.icon}</span>
              <span>{category.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* News Grid */}
      <div className="max-w-7xl mx-auto px-4">
        {loading ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-xl text-gray-700">Loading latest medical news...</p>
          </div>
        ) : news.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">No news found</h3>
            <p className="text-gray-600">Try adjusting your search or category filter</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {news.map((item) => (
              <article
                key={item._id}
                onClick={() => handleNewsClick(item)}
                className="bg-white rounded-xl overflow-hidden cursor-pointer transition-all hover:shadow-xl hover:-translate-y-1 border border-gray-200 group"
              >
                {item.imageUrl && (
                  <div className="relative h-48 overflow-hidden bg-gradient-to-br from-primary-500 to-primary-600">
                    <img 
                      src={item.imageUrl} 
                      alt={item.title} 
                      onError={(e) => e.target.style.display = 'none'}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-4 right-4 px-4 py-2 bg-white/95 rounded-full text-xs font-bold text-primary-600 uppercase shadow-md">
                      {categories.find(c => c.id === item.category)?.icon || '📰'} {item.category}
                    </div>
                  </div>
                )}
                
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2 leading-tight">
                    {item.title}
                  </h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {truncateText(item.summary, 150)}
                  </p>
                  
                  <div className="flex flex-wrap gap-4 mb-4 pb-4 border-b border-gray-200 text-sm text-gray-500">
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span>{formatDate(item.publishedDate)}</span>
                    </div>
                    
                    {item.sourceName && (
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                        </svg>
                        <span className="truncate">{item.sourceName}</span>
                      </div>
                    )}
                  </div>
                  
                  <button className="flex items-center gap-2 text-primary-600 font-semibold group-hover:gap-3 transition-all">
                    Read Full Article
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-4 mt-8">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-6 py-3 bg-white text-primary-600 font-semibold rounded-lg hover:shadow-md hover:bg-primary-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed border border-gray-200"
            >
              Previous
            </button>
            
            <div className="text-gray-700 font-semibold bg-white px-6 py-3 rounded-lg border border-gray-200">
              Page {currentPage} of {totalPages}
            </div>
            
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-6 py-3 bg-white text-primary-600 font-semibold rounded-lg hover:shadow-md hover:bg-primary-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed border border-gray-200"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Modal for Full Article */}
      {showModal && selectedNews && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4 overflow-y-auto"
          onClick={() => setShowModal(false)}
        >
          <div 
            className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto relative animate-slideUp shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setShowModal(false)}
              className="sticky top-4 float-right mr-4 w-10 h-10 rounded-full bg-gray-800 text-white hover:bg-gray-900 flex items-center justify-center transition-all hover:rotate-90 z-10 shadow-lg"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            
            {selectedNews.imageUrl && (
              <img 
                src={selectedNews.imageUrl} 
                alt={selectedNews.title} 
                className="w-full max-h-96 object-cover"
              />
            )}
            
            <div className="p-8">
              <div className="inline-block px-4 py-2 bg-primary-50 rounded-full text-sm font-bold text-primary-600 uppercase mb-4">
                {categories.find(c => c.id === selectedNews.category)?.icon || '📰'} {selectedNews.category}
              </div>
              
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 leading-tight">
                {selectedNews.title}
              </h2>
              
              <div className="text-gray-600 text-sm mb-6 pb-6 border-b-2 border-gray-200">
                <span>{formatDate(selectedNews.publishedDate)}</span>
                {selectedNews.author && <span> • By {selectedNews.author}</span>}
                {selectedNews.sourceName && <span> • {selectedNews.sourceName}</span>}
              </div>
              
              <div className="text-gray-700 text-lg leading-relaxed mb-6 whitespace-pre-wrap">
                {selectedNews.content}
              </div>
              
              {selectedNews.sourceUrl && (
                <a
                  href={selectedNews.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 hover:shadow-lg transition-all"
                >
                  Read Original Article
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicalNews;

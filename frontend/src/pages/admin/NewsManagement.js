import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { toast } from 'react-toastify';

const CATEGORIES = ['All', 'general', 'covid', 'research', 'technology', 'wellness', 'disease', 'vaccination'];

const CAT_STYLE = {
  general:     { color: '#94a3b8', bg: 'rgba(148,163,184,0.15)', border: 'rgba(148,163,184,0.3)', icon: '📰' },
  covid:       { color: '#f87171', bg: 'rgba(239,68,68,0.12)',   border: 'rgba(239,68,68,0.3)',   icon: '🦠' },
  research:    { color: '#60a5fa', bg: 'rgba(59,130,246,0.12)',  border: 'rgba(59,130,246,0.3)',  icon: '🔬' },
  technology:  { color: '#a78bfa', bg: 'rgba(139,92,246,0.12)', border: 'rgba(139,92,246,0.3)', icon: '💻' },
  wellness:    { color: '#34d399', bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.3)', icon: '🌿' },
  disease:     { color: '#fb923c', bg: 'rgba(249,115,22,0.12)', border: 'rgba(249,115,22,0.3)', icon: '🏥' },
  vaccination: { color: '#c084fc', bg: 'rgba(192,132,252,0.12)',border: 'rgba(192,132,252,0.3)',icon: '💉' },
};

const EMPTY_FORM = { title: '', summary: '', content: '', category: 'general', sourceName: '', sourceUrl: '', imageUrl: '', author: '' };

export default function NewsManagement() {
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formLoading, setFormLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const fetchArticles = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ limit: 50 });
      if (categoryFilter !== 'All') params.append('category', categoryFilter);
      if (search) params.append('search', search);
      const response = await api.get(`/news?${params}`);
      setArticles(response.data.data || response.data.articles || []);
    } catch { toast.error('Failed to load news'); }
    finally { setLoading(false); }
  }, [categoryFilter, search]);

  useEffect(() => { fetchArticles(); }, [fetchArticles]);

  const handleRefresh = async () => {
    if (!window.confirm('Refresh news from NewsAPI?')) return;
    try { setRefreshing(true); await api.post('/news/refresh'); toast.success('News refreshed!'); fetchArticles(); }
    catch (e) { toast.error(e.response?.data?.message || 'Refresh failed'); }
    finally { setRefreshing(false); }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try { setDeletingId(id); await api.delete(`/news/${id}`); toast.success('Deleted!'); setArticles(prev => prev.filter(a => a._id !== id)); }
    catch { toast.error('Delete failed'); }
    finally { setDeletingId(null); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.summary || !formData.category) { toast.error('Title, summary, and category are required'); return; }
    try {
      setFormLoading(true);
      await api.post('/news', formData);
      toast.success('Article published!');
      setShowModal(false); setFormData(EMPTY_FORM); fetchArticles();
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to publish'); }
    finally { setFormLoading(false); }
  };

  const handleChange = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const inputStyle = { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: '#e2e8f0' };

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)' }}>
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-0 w-72 h-72 rounded-full opacity-8" style={{ background: 'radial-gradient(circle, #6366f1, transparent)' }}></div>
      </div>

      <div className="relative z-10 p-6 lg:p-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-10 gap-4">
          <div>
            <button onClick={() => navigate('/admin/dashboard')} className="flex items-center gap-1.5 text-purple-300 hover:text-white text-sm font-medium mb-3 transition">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
              Back to Dashboard
            </button>
            <h1 className="text-4xl font-extrabold text-white tracking-tight">
              News <span style={{ background: 'linear-gradient(90deg, #34d399, #60a5fa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Management</span>
            </h1>
            <p className="text-slate-400 mt-2 text-sm">Publish, curate, and manage medical news articles</p>
          </div>
          <div className="flex gap-3">
            <button onClick={handleRefresh} disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-50"
              style={{ background: 'rgba(255,255,255,0.07)', color: '#94a3b8', border: '1px solid rgba(255,255,255,0.12)' }}>
              <svg className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
              {refreshing ? 'Refreshing...' : 'Refresh API'}
            </button>
            <button onClick={() => { setFormData(EMPTY_FORM); setShowModal(true); }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)', boxShadow: '0 4px 20px rgba(124,58,237,0.4)' }}>
              + Add Article
            </button>
          </div>
        </div>

        {/* Search + Category Tabs */}
        <div className="rounded-2xl p-4 mb-6 flex flex-col md:flex-row items-start md:items-center gap-4" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(12px)' }}>
          <div className="flex gap-2 flex-wrap">
            {CATEGORIES.map(cat => {
              const s = CAT_STYLE[cat.toLowerCase()] || {};
              const isActive = categoryFilter === cat;
              return (
                <button key={cat} onClick={() => setCategoryFilter(cat)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5"
                  style={isActive
                    ? { background: s.bg || 'rgba(99,102,241,0.2)', color: s.color || '#a5b4fc', border: `1px solid ${s.border || 'rgba(99,102,241,0.4)'}`, boxShadow: `0 0 12px ${s.bg || 'rgba(99,102,241,0.1)'}` }
                    : { background: 'rgba(255,255,255,0.05)', color: '#64748b', border: '1px solid rgba(255,255,255,0.08)' }
                  }>
                  {s.icon} {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              );
            })}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); setSearch(searchInput); }} className="flex gap-2 ml-auto w-full md:w-auto">
            <input value={searchInput} onChange={e => setSearchInput(e.target.value)} placeholder="Search articles..." className="rounded-xl px-4 py-2.5 text-sm placeholder-slate-600 focus:outline-none w-full md:w-52" style={inputStyle} />
            <button type="submit" className="px-4 py-2.5 rounded-xl text-sm font-bold text-white" style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)' }}>Search</button>
            {search && <button type="button" onClick={() => { setSearch(''); setSearchInput(''); }} className="px-3 rounded-xl text-slate-400" style={{ background: 'rgba(255,255,255,0.06)' }}>✕</button>}
          </form>
        </div>

        <p className="text-slate-600 text-sm mb-5 font-medium">{articles.length} article{articles.length !== 1 ? 's' : ''}</p>

        {/* Articles Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-16 h-16 rounded-full border-4 border-teal-500/20 border-t-teal-500 animate-spin"></div>
            <p className="text-slate-400 text-sm animate-pulse">Loading articles...</p>
          </div>
        ) : articles.length === 0 ? (
          <div className="rounded-2xl py-20 text-center" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="text-6xl mb-4">📰</div>
            <p className="text-white font-bold text-lg">No articles found</p>
            <p className="text-slate-500 text-sm mt-1">Add one or refresh from NewsAPI</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {articles.map(article => {
              const catStyle = CAT_STYLE[article.category] || CAT_STYLE.general;
              return (
                <div key={article._id} className="rounded-2xl overflow-hidden flex flex-col group transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(12px)' }}>
                  {/* Top accent line */}
                  <div className="h-1 w-full" style={{ background: `linear-gradient(90deg, ${catStyle.color}, transparent)` }}></div>
                  {article.imageUrl && (
                    <div className="overflow-hidden h-40">
                      <img src={article.imageUrl} alt={article.title} className="w-full h-40 object-cover group-hover:scale-110 transition-transform duration-500" onError={e => { e.target.style.display = 'none'; }} />
                    </div>
                  )}
                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold" style={{ background: catStyle.bg, color: catStyle.color, border: `1px solid ${catStyle.border}` }}>
                        {catStyle.icon} {article.category}
                      </span>
                      {article.isVerified && <span className="text-xs font-semibold" style={{ color: '#34d399' }}>✓ Verified</span>}
                    </div>
                    <h3 className="text-white font-bold text-sm leading-snug mb-2 line-clamp-2">{article.title}</h3>
                    <p className="text-slate-500 text-xs leading-relaxed line-clamp-2 flex-1">{article.summary}</p>
                    <div className="flex items-center justify-between mt-4 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                      <div>
                        {article.sourceName && <p className="text-slate-400 text-xs font-semibold">{article.sourceName}</p>}
                        <p className="text-slate-600 text-xs">{new Date(article.publishedAt || article.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                      </div>
                      <button onClick={() => handleDelete(article._id, article.title)} disabled={deletingId === article._id}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all disabled:opacity-50"
                        style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.25)' }}>
                        {deletingId === article._id ? '...' : 'Delete'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)' }}>
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl" style={{ background: 'linear-gradient(135deg, #1e1b4b, #1e293b)', border: '1px solid rgba(255,255,255,0.12)', boxShadow: '0 40px 80px rgba(0,0,0,0.6)' }}>
            <div className="p-6 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <div>
                <h2 className="text-xl font-black text-white">Publish New Article</h2>
                <p className="text-slate-500 text-xs mt-0.5">Add a new medical news article to the platform</p>
              </div>
              <button onClick={() => setShowModal(false)} className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition" style={{ background: 'rgba(255,255,255,0.06)' }}>×</button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              {[
                { name: 'title', label: 'Title *', placeholder: 'Article headline...', type: 'input' },
                { name: 'summary', label: 'Summary *', placeholder: 'Brief description...', type: 'textarea', rows: 2 },
                { name: 'content', label: 'Content', placeholder: 'Full article content...', type: 'textarea', rows: 3 },
              ].map(f => (
                <div key={f.name}>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wider">{f.label}</label>
                  {f.type === 'input'
                    ? <input name={f.name} value={formData[f.name]} onChange={handleChange} placeholder={f.placeholder} required={f.label.includes('*')} className="w-full rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" style={inputStyle} />
                    : <textarea name={f.name} value={formData[f.name]} onChange={handleChange} rows={f.rows} placeholder={f.placeholder} className="w-full rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none" style={inputStyle} />
                  }
                </div>
              ))}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wider">Category *</label>
                  <select name="category" value={formData.category} onChange={handleChange} className="w-full rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" style={inputStyle}>
                    {CATEGORIES.filter(c => c !== 'All').map(cat => <option key={cat} value={cat}>{CAT_STYLE[cat]?.icon} {cat.charAt(0).toUpperCase() + cat.slice(1)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wider">Source Name</label>
                  <input name="sourceName" value={formData.sourceName} onChange={handleChange} placeholder="e.g. WHO, WebMD" className="w-full rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" style={inputStyle} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wider">Author</label>
                  <input name="author" value={formData.author} onChange={handleChange} placeholder="Author name" className="w-full rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" style={inputStyle} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wider">Image URL</label>
                  <input name="imageUrl" value={formData.imageUrl} onChange={handleChange} placeholder="https://..." className="w-full rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" style={inputStyle} />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-400 transition hover:text-white" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>Cancel</button>
                <button type="submit" disabled={formLoading} className="px-6 py-2.5 rounded-xl text-sm font-bold text-white transition disabled:opacity-50" style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)', boxShadow: '0 4px 20px rgba(124,58,237,0.4)' }}>
                  {formLoading ? 'Publishing...' : '🚀 Publish Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

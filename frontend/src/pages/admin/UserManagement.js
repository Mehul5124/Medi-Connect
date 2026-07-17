import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { toast } from 'react-toastify';

export default function UserManagement() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [actionLoading, setActionLoading] = useState(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ page: pagination.page, limit: 10 });
      if (roleFilter !== 'all') params.append('role', roleFilter);
      if (search) params.append('search', search);
      const response = await api.get(`/admin/users?${params}`);
      setUsers(response.data.data.users);
      setPagination(prev => ({
        ...prev,
        pages: response.data.data.pages,
        total: response.data.data.total
      }));
    } catch (error) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [roleFilter, search, pagination.page]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleToggleActive = async (user) => {
    const action = user.isActive ? 'deactivate' : 'activate';
    if (!window.confirm(`Are you sure you want to ${action} ${user.firstName} ${user.lastName}?`)) return;
    try {
      setActionLoading(user._id);
      await api.put(`/admin/users/${user._id}`, { isActive: !user.isActive });
      toast.success(`User ${action}d successfully`);
      fetchUsers();
    } catch { toast.error(`Failed to ${action} user`); }
    finally { setActionLoading(null); }
  };

  const handleDeleteUser = async (user) => {
    if (!window.confirm(`Permanently delete ${user.firstName} ${user.lastName}?`)) return;
    try {
      setActionLoading(user._id);
      await api.delete(`/admin/users/${user._id}`);
      toast.success('User deleted');
      fetchUsers();
    } catch { toast.error('Failed to delete user'); }
    finally { setActionLoading(null); }
  };

  const tabs = [
    { key: 'all',     label: 'All Users',  icon: '👥', count: pagination.total },
    { key: 'patient', label: 'Patients',   icon: '🏥', count: null },
    { key: 'doctor',  label: 'Doctors',    icon: '👨‍⚕️', count: null },
  ];

  const avatarGradients = [
    'from-violet-500 to-purple-600',
    'from-blue-500 to-cyan-600',
    'from-pink-500 to-rose-600',
    'from-emerald-500 to-teal-600',
    'from-orange-500 to-amber-600',
    'from-indigo-500 to-blue-600',
  ];

  const getGradient = (name) => {
    const idx = (name?.charCodeAt(0) || 0) % avatarGradients.length;
    return avatarGradients[idx];
  };

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)' }}>
      {/* Decorative blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #7c3aed, transparent)' }}></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #2563eb, transparent)' }}></div>
      </div>

      <div className="relative z-10 p-6 lg:p-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-10 gap-4">
          <div>
            <button
              onClick={() => navigate('/admin/dashboard')}
              className="flex items-center gap-1.5 text-purple-300 hover:text-white text-sm font-medium mb-3 transition"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Dashboard
            </button>
            <h1 className="text-4xl font-extrabold text-white tracking-tight">
              User <span style={{ background: 'linear-gradient(90deg, #a78bfa, #60a5fa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Management</span>
            </h1>
            <p className="text-slate-400 mt-2 text-sm">Manage all registered patients and doctors</p>
          </div>

          {/* Total badge */}
          <div className="rounded-2xl px-6 py-4 text-center" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)' }}>
            <p className="text-slate-400 text-xs font-medium uppercase tracking-widest mb-1">Total Users</p>
            <p className="text-4xl font-black" style={{ background: 'linear-gradient(90deg, #a78bfa, #60a5fa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{pagination.total}</p>
          </div>
        </div>

        {/* Tabs + Search */}
        <div className="rounded-2xl p-4 mb-6 flex flex-col md:flex-row items-start md:items-center gap-4" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)' }}>
          <div className="flex gap-2 flex-wrap">
            {tabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => { setRoleFilter(tab.key); setPagination(prev => ({ ...prev, page: 1 })); }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200"
                style={roleFilter === tab.key
                  ? { background: 'linear-gradient(135deg, #7c3aed, #2563eb)', color: '#fff', boxShadow: '0 4px 15px rgba(124,58,237,0.4)' }
                  : { background: 'rgba(255,255,255,0.07)', color: '#94a3b8' }
                }
              >
                <span>{tab.icon}</span> {tab.label}
                {tab.count !== null && (
                  <span className="ml-1 px-2 py-0.5 rounded-full text-xs" style={{ background: 'rgba(255,255,255,0.15)' }}>{tab.count}</span>
                )}
              </button>
            ))}
          </div>
          <form onSubmit={handleSearch} className="flex gap-2 ml-auto w-full md:w-auto">
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none w-full md:w-64"
              style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)' }}
            />
            <button type="submit" className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition" style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)' }}>
              Search
            </button>
            {search && (
              <button type="button" onClick={() => { setSearch(''); setSearchInput(''); setPagination(prev => ({ ...prev, page: 1 })); }}
                className="px-3 py-2.5 rounded-xl text-sm text-slate-400 hover:text-white transition" style={{ background: 'rgba(255,255,255,0.07)' }}>
                ✕
              </button>
            )}
          </form>
        </div>

        {/* Table Card */}
        <div className="rounded-2xl overflow-hidden mb-6" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.09)', backdropFilter: 'blur(12px)' }}>
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-purple-500/20 border-t-purple-500 animate-spin"></div>
                <div className="absolute inset-0 rounded-full border-4 border-blue-500/10 border-b-blue-500 animate-spin" style={{ animationDuration: '1.5s', animationDirection: 'reverse' }}></div>
              </div>
              <p className="text-slate-400 text-sm font-medium animate-pulse">Loading users...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-24">
              <div className="text-6xl mb-4">🔍</div>
              <p className="text-white font-bold text-lg">No users found</p>
              <p className="text-slate-500 text-sm mt-1">Try adjusting your filters or search</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    {['User', 'Role', 'Phone', 'Joined', 'Status', 'Actions'].map(h => (
                      <th key={h} className={`px-6 py-4 text-xs font-bold uppercase tracking-widest text-slate-500 ${h === 'Actions' ? 'text-right' : 'text-left'}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((user, idx) => (
                    <tr key={user._id} className="group transition-all duration-150 hover:bg-white/5" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${getGradient(user.firstName)} flex items-center justify-center text-white font-bold text-sm shadow-lg flex-shrink-0`}>
                            {user.firstName?.[0]}{user.lastName?.[0]}
                          </div>
                          <div>
                            <p className="text-white font-semibold text-sm">{user.firstName} {user.lastName}</p>
                            <p className="text-slate-500 text-xs mt-0.5">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold" style={
                          user.role === 'doctor'  ? { background: 'rgba(16,185,129,0.15)', color: '#34d399', border: '1px solid rgba(16,185,129,0.3)' } :
                          user.role === 'patient' ? { background: 'rgba(59,130,246,0.15)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.3)' } :
                                                    { background: 'rgba(168,85,247,0.15)', color: '#c084fc', border: '1px solid rgba(168,85,247,0.3)' }
                        }>
                          {user.role === 'doctor' ? '👨‍⚕️' : user.role === 'patient' ? '🏥' : '🔑'}
                          {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                        </span>
                        {user.role === 'doctor' && !user.isApproved && (
                          <span className="ml-1 px-2 py-0.5 rounded-full text-xs font-bold" style={{ background: 'rgba(251,191,36,0.15)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.3)' }}>Pending</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-slate-400 text-sm">{user.phone || '—'}</td>
                      <td className="px-6 py-4 text-slate-500 text-xs">
                        {new Date(user.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold" style={
                          user.isActive
                            ? { background: 'rgba(16,185,129,0.12)', color: '#34d399', border: '1px solid rgba(16,185,129,0.25)' }
                            : { background: 'rgba(239,68,68,0.12)', color: '#f87171', border: '1px solid rgba(239,68,68,0.25)' }
                        }>
                          <span className={`w-1.5 h-1.5 rounded-full ${user.isActive ? 'bg-emerald-400' : 'bg-red-400'}`}></span>
                          {user.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {actionLoading === user._id ? (
                            <div className="w-6 h-6 rounded-full border-2 border-purple-500/30 border-t-purple-400 animate-spin"></div>
                          ) : (
                            <>
                              <button onClick={() => handleToggleActive(user)}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200"
                                style={user.isActive
                                  ? { background: 'rgba(251,191,36,0.1)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.3)' }
                                  : { background: 'rgba(16,185,129,0.1)', color: '#34d399', border: '1px solid rgba(16,185,129,0.3)' }
                                }>
                                {user.isActive ? 'Deactivate' : 'Activate'}
                              </button>
                              <button onClick={() => handleDeleteUser(user)}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200"
                                style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.25)' }}>
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-between rounded-2xl px-6 py-4" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.09)' }}>
            <p className="text-slate-500 text-sm">
              Page <span className="text-white font-semibold">{pagination.page}</span> of <span className="text-white font-semibold">{pagination.pages}</span> &nbsp;·&nbsp; {pagination.total} users
            </p>
            <div className="flex gap-2">
              {[['← Prev', pagination.page === 1, () => setPagination(p => ({ ...p, page: p.page - 1 }))],
                ['Next →', pagination.page === pagination.pages, () => setPagination(p => ({ ...p, page: p.page + 1 }))]].map(([label, disabled, handler]) => (
                <button key={label} disabled={disabled} onClick={handler}
                  className="px-4 py-2 rounded-xl text-sm font-semibold transition-all disabled:opacity-30"
                  style={{ background: 'rgba(255,255,255,0.07)', color: '#94a3b8', border: '1px solid rgba(255,255,255,0.1)' }}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

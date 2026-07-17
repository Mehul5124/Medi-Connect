import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { toast } from 'react-toastify';

const STATUS_CONFIG = {
  all:       { label: 'All',       gradFrom: '#6366f1', gradTo: '#8b5cf6', icon: '📋', textColor: '#a5b4fc', bg: 'rgba(99,102,241,0.12)', border: 'rgba(99,102,241,0.3)' },
  pending:   { label: 'Pending',   gradFrom: '#f59e0b', gradTo: '#d97706', icon: '⏳', textColor: '#fcd34d', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.3)' },
  accepted:  { label: 'Accepted',  gradFrom: '#10b981', gradTo: '#059669', icon: '✅', textColor: '#6ee7b7', bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.3)' },
  completed: { label: 'Completed', gradFrom: '#3b82f6', gradTo: '#2563eb', icon: '🏁', textColor: '#93c5fd', bg: 'rgba(59,130,246,0.12)', border: 'rgba(59,130,246,0.3)' },
  cancelled: { label: 'Cancelled', gradFrom: '#64748b', gradTo: '#475569', icon: '❌', textColor: '#94a3b8', bg: 'rgba(100,116,139,0.12)', border: 'rgba(100,116,139,0.3)' },
  rejected:  { label: 'Rejected',  gradFrom: '#ef4444', gradTo: '#dc2626', icon: '🚫', textColor: '#fca5a5', bg: 'rgba(239,68,68,0.12)', border: 'rgba(239,68,68,0.3)' },
};

export default function AppointmentOversight() {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [summaryStats, setSummaryStats] = useState({ total: 0, pending: 0, accepted: 0, completed: 0, cancelled: 0, rejected: 0 });

  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ page: pagination.page, limit: 15 });
      if (statusFilter !== 'all') params.append('status', statusFilter);
      const response = await api.get(`/appointments/all/list?${params}`);
      setAppointments(response.data.data);
      setPagination(prev => ({
        ...prev,
        pages: response.data.pagination?.pages || 1,
        total: response.data.pagination?.total || response.data.data.length
      }));
    } catch { toast.error('Failed to load appointments'); }
    finally { setLoading(false); }
  }, [statusFilter, pagination.page]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const r = await api.get('/appointments/all/list?limit=1000');
        const all = r.data.data || [];
        setSummaryStats({
          total: all.length,
          pending:   all.filter(a => a.status === 'pending').length,
          accepted:  all.filter(a => a.status === 'accepted').length,
          completed: all.filter(a => a.status === 'completed').length,
          cancelled: all.filter(a => a.status === 'cancelled').length,
          rejected:  all.filter(a => a.status === 'rejected').length,
        });
      } catch {}
    };
    fetchStats();
  }, []);

  useEffect(() => { fetchAppointments(); }, [fetchAppointments]);

  const statCards = Object.keys(STATUS_CONFIG).map(key => ({
    key, ...STATUS_CONFIG[key], count: key === 'all' ? summaryStats.total : summaryStats[key]
  }));

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)' }}>
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #10b981, transparent)', transform: 'translate(30%, -30%)' }}></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #3b82f6, transparent)', transform: 'translate(-30%, 30%)' }}></div>
      </div>

      <div className="relative z-10 p-6 lg:p-10">
        {/* Header */}
        <div className="mb-10">
          <button onClick={() => navigate('/admin/dashboard')} className="flex items-center gap-1.5 text-purple-300 hover:text-white text-sm font-medium mb-3 transition">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            Back to Dashboard
          </button>
          <h1 className="text-4xl font-extrabold text-white tracking-tight">
            Appointment <span style={{ background: 'linear-gradient(90deg, #34d399, #60a5fa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Oversight</span>
          </h1>
          <p className="text-slate-400 mt-2 text-sm">Monitor every appointment across the platform in real-time</p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {statCards.map(card => (
            <button
              key={card.key}
              onClick={() => { setStatusFilter(card.key); setPagination(prev => ({ ...prev, page: 1 })); }}
              className="rounded-2xl p-4 text-center transition-all duration-200 hover:scale-105 group"
              style={{
                background: statusFilter === card.key
                  ? `linear-gradient(135deg, ${card.gradFrom}, ${card.gradTo})`
                  : 'rgba(255,255,255,0.05)',
                border: statusFilter === card.key
                  ? `1px solid ${card.gradFrom}66`
                  : '1px solid rgba(255,255,255,0.08)',
                boxShadow: statusFilter === card.key ? `0 8px 32px ${card.gradFrom}40` : 'none',
              }}
            >
              <div className="text-2xl mb-2">{card.icon}</div>
              <p className="text-2xl font-black text-white">{card.count}</p>
              <p className={`text-xs font-semibold mt-1 ${statusFilter === card.key ? 'text-white/80' : 'text-slate-500'}`}>{card.label}</p>
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="rounded-2xl overflow-hidden mb-6" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(12px)' }}>
          {/* Table header bar */}
          <div className="px-6 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}>
            <div className="flex items-center gap-2">
              <span className="text-white font-semibold">Appointments</span>
              {!loading && <span className="px-2.5 py-0.5 rounded-full text-xs font-bold" style={{ background: 'rgba(99,102,241,0.2)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.3)' }}>{pagination.total}</span>}
            </div>
            <div className="flex gap-1.5">
              {Object.keys(STATUS_CONFIG).map(key => (
                <button key={key} onClick={() => { setStatusFilter(key); setPagination(prev => ({ ...prev, page: 1 })); }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200"
                  style={statusFilter === key
                    ? { background: `linear-gradient(135deg, ${STATUS_CONFIG[key].gradFrom}, ${STATUS_CONFIG[key].gradTo})`, color: '#fff' }
                    : { background: 'rgba(255,255,255,0.06)', color: '#64748b' }
                  }>
                  {STATUS_CONFIG[key].label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <div className="w-16 h-16 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin"></div>
              <p className="text-slate-400 text-sm animate-pulse">Loading appointments...</p>
            </div>
          ) : appointments.length === 0 ? (
            <div className="text-center py-24">
              <div className="text-6xl mb-4">📅</div>
              <p className="text-white font-bold text-lg">No appointments found</p>
              <p className="text-slate-500 text-sm mt-1">Try a different status filter</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    {['Patient', 'Doctor', 'Date & Time', 'Reason', 'Status'].map(h => (
                      <th key={h} className="px-6 py-4 text-left text-xs font-bold uppercase tracking-widest text-slate-600">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {appointments.map(apt => {
                    const cfg = STATUS_CONFIG[apt.status] || STATUS_CONFIG.all;
                    return (
                      <tr key={apt._id} className="transition-all duration-150 hover:bg-white/5 group" style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
                              {apt.patient?.firstName?.[0]}{apt.patient?.lastName?.[0]}
                            </div>
                            <div>
                              <p className="text-white text-sm font-semibold">{apt.patient?.firstName} {apt.patient?.lastName}</p>
                              <p className="text-slate-500 text-xs">{apt.patient?.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                              {apt.doctor?.firstName?.[0]}{apt.doctor?.lastName?.[0]}
                            </div>
                            <div>
                              <p className="text-white text-sm font-semibold">Dr. {apt.doctor?.firstName} {apt.doctor?.lastName}</p>
                              <p className="text-slate-500 text-xs">{apt.doctor?.specialization}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-white text-sm font-medium">{new Date(apt.appointmentDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                          <p className="text-slate-500 text-xs mt-0.5">{apt.appointmentTime}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-slate-400 text-sm max-w-xs truncate">{apt.reason || '—'}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold" style={{ background: cfg.bg, color: cfg.textColor, border: `1px solid ${cfg.border}` }}>
                            {cfg.icon} {cfg.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-between rounded-2xl px-6 py-4" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <p className="text-slate-500 text-sm">Page <span className="text-white font-semibold">{pagination.page}</span> of <span className="text-white font-semibold">{pagination.pages}</span></p>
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

// Doctor Approval Page — Premium Dark Theme
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { toast } from 'react-toastify';

export default function DoctorApproval() {
  const navigate = useNavigate();
  const [pendingDoctors, setPendingDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => { fetchPendingDoctors(); }, []);

  const fetchPendingDoctors = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/doctors/pending-approval');
      setPendingDoctors(response.data.data);
    } catch {
      toast.error('Failed to load pending doctors');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (doctorId) => {
    if (!window.confirm('Approve this doctor?')) return;
    try {
      setActionLoading(doctorId);
      await api.patch(`/admin/doctors/${doctorId}/approve`);
      toast.success('Doctor approved successfully! 🎉');
      fetchPendingDoctors();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve doctor');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) { toast.error('Please provide a rejection reason'); return; }
    try {
      setActionLoading(selectedDoctor._id);
      await api.patch(`/admin/doctors/${selectedDoctor._id}/reject`, { reason: rejectReason });
      toast.success('Application rejected');
      setShowModal(false); setRejectReason(''); setSelectedDoctor(null);
      fetchPendingDoctors();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject');
    } finally {
      setActionLoading(null);
    }
  };

  const infoFields = [
    { label: 'Specialization', key: 'specialization', icon: '🔬', color: '#60a5fa' },
    { label: 'Qualification',  key: 'qualification',  icon: '🎓', color: '#34d399' },
    { label: 'Experience',     key: 'experience',     icon: '⏱️', color: '#a78bfa', suffix: ' years' },
    { label: 'License No.',    key: 'licenseNumber',  icon: '📜', color: '#fbbf24' },
    { label: 'Consult. Fee',   key: 'consultationFee',icon: '💰', color: '#f87171', prefix: '₹' },
    { label: 'Contact',        key: 'phone',          icon: '📞', color: '#fb923c' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)' }}>
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-6 relative">
            <div className="absolute inset-0 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin"></div>
            <div className="absolute inset-3 rounded-full border-4 border-blue-500/10 border-b-blue-400 animate-spin" style={{ animationDuration: '1.5s', animationDirection: 'reverse' }}></div>
          </div>
          <p className="text-white font-semibold text-lg">Loading Applications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)' }}>
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #10b981, transparent)', transform: 'translate(30%,-30%)' }}></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full opacity-8" style={{ background: 'radial-gradient(circle, #f59e0b, transparent)', transform: 'translate(-30%,30%)' }}></div>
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
              Doctor <span style={{ background: 'linear-gradient(90deg, #34d399, #60a5fa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Approvals</span>
            </h1>
            <p className="text-slate-400 mt-2 text-sm">Review, verify, and approve doctor applications to the platform</p>
          </div>

          <div className="flex items-center gap-3">
            {/* Pending Count Badge */}
            <div className="rounded-2xl px-5 py-3 text-center" style={{ background: pendingDoctors.length > 0 ? 'rgba(245,158,11,0.1)' : 'rgba(16,185,129,0.1)', border: pendingDoctors.length > 0 ? '1px solid rgba(245,158,11,0.3)' : '1px solid rgba(16,185,129,0.3)' }}>
              <p className="text-xs font-bold uppercase tracking-wider mb-0.5" style={{ color: pendingDoctors.length > 0 ? '#fbbf24' : '#34d399' }}>Pending</p>
              <p className="text-3xl font-black text-white">{pendingDoctors.length}</p>
            </div>
            <button onClick={fetchPendingDoctors} className="p-3 rounded-xl transition-all hover:scale-110" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }} title="Refresh">
              <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
            </button>
          </div>
        </div>

        {/* Empty State */}
        {pendingDoctors.length === 0 ? (
          <div className="rounded-2xl py-24 text-center" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
            <div className="w-20 h-20 mx-auto rounded-full flex items-center justify-center text-4xl mb-5" style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)' }}>✅</div>
            <h3 className="text-white font-black text-2xl mb-2">All Caught Up!</h3>
            <p className="text-slate-500 text-sm">No pending doctor applications at the moment.</p>
          </div>
        ) : (
          <div className="space-y-5">
            {pendingDoctors.map((doctor) => (
              <div key={doctor._id} className="rounded-2xl overflow-hidden group transition-all duration-300 hover:shadow-2xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.09)', backdropFilter: 'blur(12px)' }}>
                {/* Top accent line */}
                <div className="h-1 w-full" style={{ background: 'linear-gradient(90deg, #f59e0b, #d97706, transparent)' }}></div>

                <div className="p-6 flex flex-col lg:flex-row gap-6">
                  {/* Left — Doctor Info */}
                  <div className="flex-1">
                    {/* Name & Header */}
                    <div className="flex items-start justify-between mb-5">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black text-white shadow-xl" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                          {doctor.firstName?.[0]}{doctor.lastName?.[0]}
                        </div>
                        <div>
                          <h3 className="text-white font-black text-xl">Dr. {doctor.firstName} {doctor.lastName}</h3>
                          <p className="text-slate-400 text-sm mt-0.5">{doctor.email}</p>
                          <p className="text-slate-600 text-xs mt-1">
                            Applied {new Date(doctor.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                          </p>
                        </div>
                      </div>
                      <span className="px-3 py-1.5 rounded-full text-xs font-black" style={{ background: 'rgba(245,158,11,0.15)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.3)' }}>
                        ⏳ Pending
                      </span>
                    </div>

                    {/* Detail Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {infoFields.map(field => (
                        <div key={field.key} className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-base">{field.icon}</span>
                            <p className="text-slate-500 text-xs font-medium">{field.label}</p>
                          </div>
                          <p className="text-white text-sm font-bold">
                            {field.prefix || ''}{doctor[field.key] || '—'}{field.suffix || ''}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Bio if present */}
                    {doctor.bio && (
                      <div className="mt-3 rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <p className="text-slate-500 text-xs font-medium mb-1">About</p>
                        <p className="text-slate-300 text-sm leading-relaxed line-clamp-2">{doctor.bio}</p>
                      </div>
                    )}
                  </div>

                  {/* Right — Action Buttons */}
                  <div className="flex lg:flex-col gap-3 lg:w-44">
                    <button
                      onClick={() => handleApprove(doctor._id)}
                      disabled={actionLoading === doctor._id}
                      className="flex-1 lg:flex-none flex items-center justify-center gap-2 py-3 px-5 rounded-xl text-sm font-black text-white transition-all hover:opacity-90 hover:scale-105 disabled:opacity-40"
                      style={{ background: 'linear-gradient(135deg, #10b981, #059669)', boxShadow: '0 4px 20px rgba(16,185,129,0.35)' }}
                    >
                      {actionLoading === doctor._id ? (
                        <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin"></div>
                      ) : (
                        <>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                          Approve
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => { setSelectedDoctor(doctor); setShowModal(true); }}
                      disabled={actionLoading === doctor._id}
                      className="flex-1 lg:flex-none flex items-center justify-center gap-2 py-3 px-5 rounded-xl text-sm font-black text-white transition-all hover:opacity-90 hover:scale-105 disabled:opacity-40"
                      style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', boxShadow: '0 4px 20px rgba(239,68,68,0.3)' }}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                      Reject
                    </button>

                    <div className="rounded-xl p-3 text-center" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <p className="text-slate-500 text-xs font-medium">Joined</p>
                      <p className="text-white text-xs font-bold mt-0.5">{new Date(doctor.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reject Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)' }}>
          <div className="w-full max-w-md rounded-3xl" style={{ background: 'linear-gradient(135deg, #1e1b4b, #1e293b)', border: '1px solid rgba(255,255,255,0.12)', boxShadow: '0 40px 80px rgba(0,0,0,0.6)' }}>
            <div className="p-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="flex items-center gap-3 mb-1">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ background: 'rgba(239,68,68,0.15)' }}>❌</div>
                <h3 className="text-white font-black text-xl">Reject Application</h3>
              </div>
              <p className="text-slate-400 text-sm mt-2">
                You are rejecting <span className="text-white font-bold">Dr. {selectedDoctor?.firstName} {selectedDoctor?.lastName}</span>'s application.
              </p>
            </div>
            <div className="p-6">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Rejection Reason *</label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Provide a clear and professional reason for rejection..."
                rows={4}
                className="w-full rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-red-500 resize-none mb-5"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }}
              />
              <div className="flex gap-3">
                <button
                  onClick={() => { setShowModal(false); setRejectReason(''); setSelectedDoctor(null); }}
                  className="flex-1 py-3 rounded-xl text-sm font-semibold text-slate-400 transition hover:text-white"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleReject}
                  disabled={!!actionLoading}
                  className="flex-1 py-3 rounded-xl text-sm font-black text-white transition hover:opacity-90 disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', boxShadow: '0 4px 20px rgba(239,68,68,0.35)' }}
                >
                  {actionLoading ? 'Rejecting...' : 'Confirm Rejection'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

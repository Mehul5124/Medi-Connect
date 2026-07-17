import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const Prescriptions = () => {
  const navigate = useNavigate();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, active: 0, deleted: 0 });
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 0 });

  useEffect(() => { fetchPrescriptions(); }, [statusFilter, currentPage]);

  const fetchPrescriptions = async () => {
    try {
      setLoading(true);
      const response = await api.get('/prescriptions/all/list', {
        params: { status: statusFilter, search: searchTerm, page: currentPage, limit: 10 }
      });
      const data = response.data.data || response.data;
      setPrescriptions(data.prescriptions || []);
      setStats(data.stats || { total: 0, active: 0, deleted: 0 });
      setPagination(data.pagination || { total: 0, pages: 0 });
    } catch {
      toast.error('Failed to load prescriptions');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => { setCurrentPage(1); fetchPrescriptions(); };

  const viewPrescription = async (id) => {
    try {
      const response = await api.get(`/prescriptions/${id}`);
      setSelectedPrescription(response.data.data?.prescription || response.data.prescription);
      setShowModal(true);
    } catch { toast.error('Failed to load prescription details'); }
  };

  const downloadPrescription = (prescription) => {
    const printWindow = window.open('', '', 'height=800,width=800');
    printWindow.document.write(generatePrescriptionHTML(prescription));
    printWindow.document.close();
    printWindow.print();
  };

  const generatePrescriptionHTML = (prescription) => `
    <!DOCTYPE html><html><head><title>Prescription - Admin Copy</title>
    <style>
      body { font-family: Arial, sans-serif; padding: 40px; }
      .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
      .section { margin: 20px 0; }
      .medicine { background: #f5f5f5; padding: 15px; margin: 10px 0; border-left: 4px solid #4F46E5; }
      .signature { margin-top: 50px; border-top: 2px solid #333; padding-top: 20px; }
      .audit { background: #FEF3C7; padding: 15px; border-left: 4px solid #F59E0B; margin: 20px 0; }
      h1 { color: #4F46E5; } h3 { color: #333; margin-bottom: 10px; }
    </style></head><body>
    <div class="header"><h1>Medical Prescription - Admin Copy</h1>
      <p><strong>Dr. ${prescription.doctor?.firstName} ${prescription.doctor?.lastName}</strong></p>
      <p>${prescription.doctor?.specialization || 'Specialist'}</p>
      <p>Email: ${prescription.doctor?.email}</p>
    </div>
    <div class="section"><h3>Patient</h3>
      <p><strong>Name:</strong> ${prescription.patient?.firstName} ${prescription.patient?.lastName}</p>
      <p><strong>Email:</strong> ${prescription.patient?.email}</p>
    </div>
    <div class="section"><h3>Diagnosis</h3><p>${prescription.diagnosis}</p></div>
    <div class="section"><h3>Medicines</h3>
      ${(prescription.medicines || []).map((med, i) => `
        <div class="medicine"><p><strong>${i + 1}. ${med.name}</strong></p>
        <p>Dosage: ${med.dosage} | Frequency: ${med.frequency} | Duration: ${med.duration}</p>
        ${med.instructions ? `<p>Instructions: ${med.instructions}</p>` : ''}
        </div>`).join('')}
    </div>
    <div class="signature"><p><strong>Digital Signature:</strong> ${prescription.digitalSignature}</p>
      <p><strong>Prescription ID:</strong> ${prescription._id}</p>
      <p><strong>Created:</strong> ${prescription.createdAt ? format(new Date(prescription.createdAt), 'PPP pp') : 'N/A'}</p>
    </div>
    <div style="margin-top:30px;font-size:11px;color:#666;text-align:center">This is an administrative copy for audit purposes only.</div>
    </body></html>`;

  const glassCard = { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(12px)' };
  const inputStyle = { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: '#e2e8f0' };

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)' }}>
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #7c3aed, transparent)' }}></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-8" style={{ background: 'radial-gradient(circle, #2563eb, transparent)' }}></div>
      </div>

      <div className="relative z-10 p-6 lg:p-10 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-10 gap-4">
          <div>
            <button onClick={() => navigate('/admin/dashboard')} className="flex items-center gap-1.5 text-purple-300 hover:text-white text-sm font-medium mb-3 transition">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
              Back to Dashboard
            </button>
            <h1 className="text-4xl font-extrabold text-white tracking-tight">
              Prescription <span style={{ background: 'linear-gradient(90deg, #a78bfa, #f472b6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Management</span>
            </h1>
            <p className="text-slate-400 mt-2 text-sm">Full audit trail of all prescriptions issued on the platform</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total',   value: stats.total,   icon: '📋', gradFrom: '#6366f1', gradTo: '#8b5cf6' },
            { label: 'Active',  value: stats.active,  icon: '✅', gradFrom: '#10b981', gradTo: '#059669' },
            { label: 'Deleted', value: stats.deleted, icon: '🗑️', gradFrom: '#ef4444', gradTo: '#dc2626' },
          ].map((s, i) => (
            <div key={i} className="rounded-2xl p-5 relative overflow-hidden group" style={glassCard}>
              <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl" style={{ background: `linear-gradient(90deg, ${s.gradFrom}, ${s.gradTo})` }}></div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-3" style={{ background: `linear-gradient(135deg, ${s.gradFrom}25, ${s.gradTo}15)`, border: `1px solid ${s.gradFrom}35` }}>{s.icon}</div>
              <p className="text-3xl font-black text-white">{s.value}</p>
              <p className="text-xs font-bold text-slate-400 mt-0.5">{s.label} Prescriptions</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="rounded-2xl p-5 mb-6 flex flex-col md:flex-row gap-4 items-end" style={glassCard}>
          <div className="flex-1">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Search</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Search by patient, doctor, or diagnosis..."
                className="flex-1 rounded-xl px-4 py-2.5 text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500"
                style={inputStyle}
              />
              <button onClick={handleSearch} className="px-5 py-2.5 rounded-xl text-sm font-bold text-white transition hover:opacity-90" style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)' }}>
                Search
              </button>
            </div>
          </div>
          <div className="w-full md:w-48">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Status Filter</label>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              style={inputStyle}>
              <option value="">All Status</option>
              <option value="active">Active Only</option>
              <option value="deleted">Deleted Only</option>
            </select>
          </div>
        </div>

        {/* Prescriptions List */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-16 h-16 relative">
              <div className="absolute inset-0 rounded-full border-4 border-purple-500/20 border-t-purple-500 animate-spin"></div>
              <div className="absolute inset-2 rounded-full border-4 border-blue-500/10 border-b-blue-400 animate-spin" style={{ animationDuration: '1.5s', animationDirection: 'reverse' }}></div>
            </div>
            <p className="text-slate-400 text-sm animate-pulse">Loading prescriptions...</p>
          </div>
        ) : prescriptions.length === 0 ? (
          <div className="rounded-2xl py-20 text-center" style={glassCard}>
            <div className="text-5xl mb-4">📋</div>
            <p className="text-white font-bold text-lg">No Prescriptions Found</p>
            <p className="text-slate-500 text-sm mt-1">Try adjusting your search or filter</p>
          </div>
        ) : (
          <>
            <div className="space-y-4 mb-6">
              {prescriptions.map((rx) => {
                const isDeleted = rx.status === 'deleted';
                return (
                  <div key={rx._id} className="rounded-2xl overflow-hidden group transition-all duration-200 hover:shadow-2xl hover:scale-[1.005]"
                    style={{ background: isDeleted ? 'rgba(239,68,68,0.06)' : 'rgba(255,255,255,0.04)', border: isDeleted ? '1px solid rgba(239,68,68,0.25)' : '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(12px)' }}>
                    {/* Accent line */}
                    <div className="h-0.5 w-full" style={{ background: isDeleted ? 'linear-gradient(90deg, #ef4444, transparent)' : 'linear-gradient(90deg, #7c3aed, #2563eb, transparent)' }}></div>

                    <div className="p-5 flex flex-col md:flex-row items-start gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3 flex-wrap">
                          {/* Patient avatar */}
                          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black text-white flex-shrink-0" style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
                            {rx.patient?.firstName?.[0]}{rx.patient?.lastName?.[0]}
                          </div>
                          <p className="text-white font-bold text-base">{rx.patient?.firstName} {rx.patient?.lastName}</p>
                          <svg className="w-4 h-4 text-slate-600 hidden md:block" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                          {/* Doctor avatar */}
                          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black text-white flex-shrink-0" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                            {rx.doctor?.firstName?.[0]}{rx.doctor?.lastName?.[0]}
                          </div>
                          <p className="text-slate-300 text-sm">Dr. {rx.doctor?.firstName} {rx.doctor?.lastName}</p>
                          <span className="ml-auto px-3 py-1 rounded-full text-xs font-black" style={
                            isDeleted
                              ? { background: 'rgba(239,68,68,0.15)', color: '#f87171', border: '1px solid rgba(239,68,68,0.3)' }
                              : { background: 'rgba(16,185,129,0.15)', color: '#34d399', border: '1px solid rgba(16,185,129,0.3)' }
                          }>
                            {isDeleted ? '✗ Deleted' : '✓ Active'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                          <div className="rounded-lg px-3 py-2" style={{ background: 'rgba(255,255,255,0.04)' }}>
                            <p className="text-slate-500 text-xs">Diagnosis</p>
                            <p className="text-white text-sm font-semibold truncate">{rx.diagnosis}</p>
                          </div>
                          <div className="rounded-lg px-3 py-2" style={{ background: 'rgba(255,255,255,0.04)' }}>
                            <p className="text-slate-500 text-xs">Medicines</p>
                            <p className="text-white text-sm font-semibold">{rx.medicines?.length || 0} prescribed</p>
                          </div>
                          <div className="rounded-lg px-3 py-2" style={{ background: 'rgba(255,255,255,0.04)' }}>
                            <p className="text-slate-500 text-xs">Issued On</p>
                            <p className="text-white text-sm font-semibold">{format(new Date(rx.createdAt), 'dd MMM yyyy')}</p>
                          </div>
                        </div>

                        {isDeleted && rx.deletedAt && (
                          <div className="mt-2 rounded-lg px-3 py-2 flex items-center gap-2" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
                            <span className="text-red-400 text-xs">🗑️ Deleted {format(new Date(rx.deletedAt), 'dd MMM yyyy')} by {rx.deletedBy?.firstName || 'Unknown'}</span>
                          </div>
                        )}
                      </div>

                      {/* Action buttons */}
                      <div className="flex gap-2 flex-shrink-0">
                        <button onClick={() => viewPrescription(rx._id)}
                          className="px-4 py-2 rounded-xl text-xs font-bold text-white transition hover:opacity-90"
                          style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', boxShadow: '0 4px 12px rgba(99,102,241,0.3)' }}>
                          View Details
                        </button>
                        <button onClick={() => downloadPrescription(rx)}
                          className="px-4 py-2 rounded-xl text-xs font-bold transition hover:opacity-90"
                          style={{ background: 'rgba(255,255,255,0.07)', color: '#94a3b8', border: '1px solid rgba(255,255,255,0.1)' }}>
                          🖨️ Print
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex items-center justify-between rounded-2xl px-6 py-4" style={glassCard}>
                <p className="text-slate-500 text-sm">Page <span className="text-white font-bold">{currentPage}</span> of <span className="text-white font-bold">{pagination.pages}</span></p>
                <div className="flex gap-2">
                  <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    className="px-4 py-2 rounded-xl text-sm font-semibold transition disabled:opacity-30" style={{ background: 'rgba(255,255,255,0.07)', color: '#94a3b8', border: '1px solid rgba(255,255,255,0.1)' }}>
                    ← Prev
                  </button>
                  <button disabled={currentPage === pagination.pages} onClick={() => setCurrentPage(p => Math.min(pagination.pages, p + 1))}
                    className="px-4 py-2 rounded-xl text-sm font-semibold transition disabled:opacity-30" style={{ background: 'rgba(255,255,255,0.07)', color: '#94a3b8', border: '1px solid rgba(255,255,255,0.1)' }}>
                    Next →
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Detail Modal */}
      {showModal && selectedPrescription && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)' }}>
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl" style={{ background: 'linear-gradient(135deg, #1e1b4b, #1e293b)', border: '1px solid rgba(255,255,255,0.12)', boxShadow: '0 40px 80px rgba(0,0,0,0.7)' }}>
            {/* Modal Header */}
            <div className="sticky top-0 p-6 rounded-t-3xl z-10 flex items-center justify-between" style={{ background: selectedPrescription.status === 'deleted' ? 'linear-gradient(135deg, #7f1d1d, #1e293b)' : 'linear-gradient(135deg, #312e81, #1e293b)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <div>
                <h2 className="text-white font-black text-xl">Prescription Details</h2>
                <p className="text-slate-400 text-sm mt-0.5">Admin Audit View · ID: {selectedPrescription._id?.slice(-8)}</p>
              </div>
              <button onClick={() => setShowModal(false)} className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition" style={{ background: 'rgba(255,255,255,0.08)' }}>×</button>
            </div>

            <div className="p-6 space-y-5">
              {/* Deleted audit banner */}
              {selectedPrescription.status === 'deleted' && (
                <div className="rounded-xl p-4" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)' }}>
                  <p className="text-red-400 font-bold mb-1">⚠️ Deleted Prescription — Audit Trail</p>
                  <p className="text-red-400/70 text-xs">Deleted: {selectedPrescription.deletedAt ? format(new Date(selectedPrescription.deletedAt), 'PPP pp') : 'N/A'}</p>
                  <p className="text-red-400/70 text-xs">By: {selectedPrescription.deletedBy?.firstName} {selectedPrescription.deletedBy?.lastName} ({selectedPrescription.deletedBy?.email || 'N/A'})</p>
                </div>
              )}

              {/* System Info */}
              <div className="rounded-xl p-4" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-3">System Info</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                  <p className="text-slate-400"><span className="text-slate-600">ID:</span> {selectedPrescription._id}</p>
                  <p className="text-slate-400"><span className="text-slate-600">Created:</span> {format(new Date(selectedPrescription.createdAt), 'dd MMM yyyy, HH:mm')}</p>
                  <p className="text-slate-400"><span className="text-slate-600">Updated:</span> {format(new Date(selectedPrescription.updatedAt), 'dd MMM yyyy, HH:mm')}</p>
                </div>
              </div>

              {/* Doctor & Patient */}
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl p-4" style={{ background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)' }}>
                  <p className="text-blue-400 text-xs font-bold uppercase tracking-wider mb-3">👨‍⚕️ Doctor</p>
                  <p className="text-white text-sm font-bold">Dr. {selectedPrescription.doctor?.firstName} {selectedPrescription.doctor?.lastName}</p>
                  <p className="text-slate-400 text-xs mt-1">{selectedPrescription.doctor?.specialization || 'Specialist'}</p>
                  <p className="text-slate-500 text-xs">{selectedPrescription.doctor?.email}</p>
                </div>
                <div className="rounded-xl p-4" style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}>
                  <p className="text-emerald-400 text-xs font-bold uppercase tracking-wider mb-3">🏥 Patient</p>
                  <p className="text-white text-sm font-bold">{selectedPrescription.patient?.firstName} {selectedPrescription.patient?.lastName}</p>
                  <p className="text-slate-400 text-xs mt-1">{selectedPrescription.patient?.email}</p>
                  <p className="text-slate-500 text-xs">{selectedPrescription.patient?.phone || 'N/A'}</p>
                </div>
              </div>

              {/* Diagnosis */}
              <div className="rounded-xl p-4" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Diagnosis</p>
                <p className="text-white text-sm leading-relaxed">{selectedPrescription.diagnosis}</p>
              </div>

              {/* Medicines */}
              <div>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-3">💊 Prescribed Medicines ({selectedPrescription.medicines?.length || 0})</p>
                <div className="space-y-2">
                  {selectedPrescription.medicines?.map((med, i) => (
                    <div key={i} className="rounded-xl p-4" style={{ background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.2)', borderLeft: '3px solid #8b5cf6' }}>
                      <p className="text-white font-bold text-sm mb-2">{i + 1}. {med.name}</p>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <p className="text-slate-400"><span className="text-slate-600">Dosage:</span> {med.dosage}</p>
                        <p className="text-slate-400"><span className="text-slate-600">Frequency:</span> {med.frequency}</p>
                        <p className="text-slate-400"><span className="text-slate-600">Duration:</span> {med.duration}</p>
                        {med.instructions && <p className="text-slate-400 col-span-3"><span className="text-slate-600">Instructions:</span> {med.instructions}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {selectedPrescription.instructions && (
                <div className="rounded-xl p-4" style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
                  <p className="text-amber-400 text-xs font-bold uppercase tracking-wider mb-2">General Instructions</p>
                  <p className="text-slate-300 text-sm">{selectedPrescription.instructions}</p>
                </div>
              )}

              {selectedPrescription.notes && (
                <div className="rounded-xl p-4" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Additional Notes</p>
                  <p className="text-slate-300 text-sm">{selectedPrescription.notes}</p>
                </div>
              )}

              {/* Signature */}
              <div className="rounded-xl p-4" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Digital Signature</p>
                <p className="text-slate-300 text-sm font-mono">{selectedPrescription.digitalSignature}</p>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 flex gap-3" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
              <button onClick={() => downloadPrescription(selectedPrescription)}
                className="flex-1 py-3 rounded-xl text-sm font-bold text-white transition hover:opacity-90"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)', boxShadow: '0 4px 20px rgba(124,58,237,0.35)' }}>
                🖨️ Print Admin Copy
              </button>
              <button onClick={() => setShowModal(false)}
                className="flex-1 py-3 rounded-xl text-sm font-semibold text-slate-400 transition hover:text-white"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Prescriptions;

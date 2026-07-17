import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import api from '../../utils/api';
import { toast } from 'react-toastify';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

export default function Analytics() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/admin/dashboard-stats');
        setStats(response.data.data);
      } catch { toast.error('Failed to load analytics'); }
      finally { setLoading(false); }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)' }}>
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-6 relative">
            <div className="absolute inset-0 rounded-full border-4 border-purple-500/20 border-t-purple-500 animate-spin"></div>
            <div className="absolute inset-2 rounded-full border-4 border-blue-500/10 border-b-blue-400 animate-spin" style={{ animationDuration: '1.5s', animationDirection: 'reverse' }}></div>
          </div>
          <p className="text-white font-semibold text-lg">Loading Analytics...</p>
          <p className="text-slate-500 text-sm mt-1 animate-pulse">Crunching the numbers</p>
        </div>
      </div>
    );
  }

  const barData = {
    labels: ['Pending', 'Completed', 'Total Appointments'],
    datasets: [{
      label: 'Count',
      data: [stats?.pendingAppointments || 0, stats?.completedAppointments || 0, stats?.totalAppointments || 0],
      backgroundColor: ['rgba(251,191,36,0.8)', 'rgba(59,130,246,0.8)', 'rgba(139,92,246,0.8)'],
      borderColor: ['#fbbf24', '#3b82f6', '#8b5cf6'],
      borderWidth: 2,
      borderRadius: 10,
      borderSkipped: false,
    }],
  };

  const doughnutData = {
    labels: ['Patients', 'Approved Doctors', 'Pending Doctors'],
    datasets: [{
      data: [stats?.totalPatients || 0, stats?.totalDoctors || 0, stats?.pendingDoctors || 0],
      backgroundColor: ['rgba(59,130,246,0.85)', 'rgba(16,185,129,0.85)', 'rgba(245,158,11,0.85)'],
      borderColor: ['#1e293b', '#1e293b', '#1e293b'],
      borderWidth: 3,
      hoverOffset: 12,
    }],
  };

  const barOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(15,12,41,0.95)',
        borderColor: 'rgba(139,92,246,0.4)',
        borderWidth: 1,
        titleColor: '#e2e8f0',
        bodyColor: '#94a3b8',
        padding: 12,
        cornerRadius: 12,
      },
    },
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#475569', stepSize: 1 }, border: { color: 'transparent' } },
      x: { grid: { display: false }, ticks: { color: '#475569' }, border: { color: 'transparent' } },
    },
  };

  const doughnutOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'bottom', labels: { color: '#94a3b8', padding: 20, font: { size: 12, weight: 'bold' } } },
      tooltip: { backgroundColor: 'rgba(15,12,41,0.95)', titleColor: '#e2e8f0', bodyColor: '#94a3b8', padding: 12, cornerRadius: 12 },
    },
    cutout: '68%',
  };

  const pct = stats?.totalAppointments > 0 ? Math.round((stats.completedAppointments / stats.totalAppointments) * 100) : 0;

  const bigCards = [
    { label: 'Total Users',    value: stats?.totalUsers,        icon: '👥', gradFrom: '#6366f1', gradTo: '#8b5cf6', sub: `+${stats?.recentUsers || 0} this week` },
    { label: 'Active Doctors', value: stats?.totalDoctors,      icon: '👨‍⚕️', gradFrom: '#10b981', gradTo: '#059669', sub: `${stats?.pendingDoctors || 0} pending` },
    { label: 'Patients',       value: stats?.totalPatients,     icon: '🏥', gradFrom: '#3b82f6', gradTo: '#2563eb', sub: 'Registered' },
    { label: 'Appointments',   value: stats?.totalAppointments, icon: '📅', gradFrom: '#f59e0b', gradTo: '#d97706', sub: `${stats?.completedAppointments || 0} completed` },
    { label: 'Avg Rating',     value: `${stats?.averageRating || 0}⭐`, icon: '⭐', gradFrom: '#ec4899', gradTo: '#db2777', sub: `${stats?.totalFeedback || 0} reviews` },
    { label: 'New This Week',  value: `+${stats?.recentUsers || 0}`, icon: '📈', gradFrom: '#14b8a6', gradTo: '#0d9488', sub: 'New signups' },
  ];

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)' }}>
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #8b5cf6, transparent)', transform: 'translateY(-50%)' }}></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full opacity-8" style={{ background: 'radial-gradient(circle, #3b82f6, transparent)', transform: 'translateY(50%)' }}></div>
      </div>

      <div className="relative z-10 p-6 lg:p-10">
        {/* Header */}
        <div className="mb-10">
          <button onClick={() => navigate('/admin/dashboard')} className="flex items-center gap-1.5 text-purple-300 hover:text-white text-sm font-medium mb-3 transition">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            Back to Dashboard
          </button>
          <h1 className="text-4xl font-extrabold text-white tracking-tight">
            Analytics <span style={{ background: 'linear-gradient(90deg, #a78bfa, #f472b6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Dashboard</span>
          </h1>
          <p className="text-slate-400 mt-2 text-sm">Platform performance & growth insights</p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
          {bigCards.map((card, i) => (
            <div key={i} className="rounded-2xl p-5 relative overflow-hidden group hover:scale-105 transition-all duration-300"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(12px)' }}>
              {/* Glowing accent */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" style={{ background: `linear-gradient(135deg, ${card.gradFrom}15, ${card.gradTo}10)` }}></div>
              <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl" style={{ background: `linear-gradient(90deg, ${card.gradFrom}, ${card.gradTo})` }}></div>
              <div className="relative z-10">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-3 shadow-lg" style={{ background: `linear-gradient(135deg, ${card.gradFrom}30, ${card.gradTo}20)`, border: `1px solid ${card.gradFrom}40` }}>
                  {card.icon}
                </div>
                <p className="text-2xl font-black text-white">{card.value ?? 0}</p>
                <p className="text-xs font-bold text-slate-300 mt-0.5">{card.label}</p>
                <p className="text-xs text-slate-600 mt-1">{card.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-6">
          {/* Bar Chart */}
          <div className="lg:col-span-3 rounded-2xl p-6" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(12px)' }}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-white font-bold text-lg">Appointment Breakdown</h3>
                <p className="text-slate-500 text-xs mt-0.5">Platform-wide appointment statistics</p>
              </div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.25)' }}>📊</div>
            </div>
            <Bar data={barData} options={barOptions} height={160} />
          </div>

          {/* Doughnut Chart */}
          <div className="lg:col-span-2 rounded-2xl p-6" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(12px)' }}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-white font-bold text-lg">User Distribution</h3>
                <p className="text-slate-500 text-xs mt-0.5">Patients vs Doctors</p>
              </div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.25)' }}>🍩</div>
            </div>
            <div className="max-w-[220px] mx-auto">
              <Doughnut data={doughnutData} options={doughnutOptions} />
            </div>
          </div>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Completion Rate */}
          <div className="rounded-2xl p-6" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(12px)' }}>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.25)' }}>🏁</div>
              <div>
                <p className="text-white font-bold">Completion Rate</p>
                <p className="text-slate-500 text-xs">Appointments finished</p>
              </div>
            </div>
            <p className="text-5xl font-black mb-4" style={{ background: 'linear-gradient(90deg, #60a5fa, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{pct}%</p>
            <div className="w-full h-2 rounded-full mb-2" style={{ background: 'rgba(255,255,255,0.08)' }}>
              <div className="h-2 rounded-full transition-all duration-1000" style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #3b82f6, #6366f1)', boxShadow: '0 0 12px rgba(99,102,241,0.6)' }}></div>
            </div>
            <p className="text-slate-500 text-xs">{stats?.completedAppointments || 0} of {stats?.totalAppointments || 0} completed</p>
          </div>

          {/* Pending Approvals */}
          <div className="rounded-2xl p-6 relative overflow-hidden" style={{ background: stats?.pendingDoctors > 0 ? 'rgba(245,158,11,0.08)' : 'rgba(16,185,129,0.08)', border: stats?.pendingDoctors > 0 ? '1px solid rgba(245,158,11,0.25)' : '1px solid rgba(16,185,129,0.25)', backdropFilter: 'blur(12px)' }}>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ background: stats?.pendingDoctors > 0 ? 'rgba(245,158,11,0.15)' : 'rgba(16,185,129,0.15)' }}>
                {stats?.pendingDoctors > 0 ? '⏳' : '✅'}
              </div>
              <div>
                <p className="text-white font-bold">Pending Approvals</p>
                <p className="text-slate-500 text-xs">Doctor applications</p>
              </div>
            </div>
            <p className="text-5xl font-black mb-4" style={{ color: stats?.pendingDoctors > 0 ? '#fbbf24' : '#34d399' }}>{stats?.pendingDoctors || 0}</p>
            {stats?.pendingDoctors > 0 ? (
              <button onClick={() => navigate('/admin/doctor-approval')}
                className="w-full py-2.5 rounded-xl text-sm font-bold transition-all duration-200 hover:opacity-90"
                style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', color: '#fff' }}>
                Review Now →
              </button>
            ) : (
              <p className="text-xs font-semibold" style={{ color: '#34d399' }}>✓ All doctors are reviewed</p>
            )}
          </div>

          {/* Rating */}
          <div className="rounded-2xl p-6" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(12px)' }}>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.25)' }}>⭐</div>
              <div>
                <p className="text-white font-bold">Patient Satisfaction</p>
                <p className="text-slate-500 text-xs">Average rating</p>
              </div>
            </div>
            <div className="flex items-end gap-2 mb-3">
              <p className="text-5xl font-black" style={{ color: '#fbbf24' }}>{stats?.averageRating || 0}</p>
              <p className="text-slate-500 mb-1 text-lg">/ 5</p>
            </div>
            <div className="flex gap-1 mb-2">
              {[1,2,3,4,5].map(n => (
                <span key={n} className="text-xl transition-all" style={{ color: n <= Math.round(stats?.averageRating || 0) ? '#fbbf24' : 'rgba(255,255,255,0.1)' }}>★</span>
              ))}
            </div>
            <p className="text-slate-600 text-xs">{stats?.totalFeedback || 0} total reviews submitted</p>
          </div>
        </div>
      </div>
    </div>
  );
}

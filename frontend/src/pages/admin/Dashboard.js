// Admin Dashboard with Statistics — Premium Dark Theme
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { toast } from 'react-toastify';

const quickActions = [
  { label: 'Approve Doctors', icon: '👨‍⚕️', route: '/admin/doctor-approval', gradFrom: '#10b981', gradTo: '#059669', desc: 'Review pending applications' },
  { label: 'Manage Users',    icon: '👥', route: '/admin/users',           gradFrom: '#6366f1', gradTo: '#8b5cf6', desc: 'View all patients & doctors' },
  { label: 'Appointments',   icon: '📅', route: '/admin/appointments',     gradFrom: '#3b82f6', gradTo: '#2563eb', desc: 'Oversight of all bookings' },
  { label: 'Prescriptions',  icon: '📋', route: '/admin/prescriptions',    gradFrom: '#f59e0b', gradTo: '#d97706', desc: 'View issued prescriptions' },
  { label: 'Analytics',      icon: '📊', route: '/admin/analytics',        gradFrom: '#ec4899', gradTo: '#db2777', desc: 'Platform performance data' },
  { label: 'News Manager',   icon: '📰', route: '/admin/news',             gradFrom: '#14b8a6', gradTo: '#0d9488', desc: 'Manage medical articles' },
  { label: 'System Logs',    icon: '🖥️', route: '/admin/logs',             gradFrom: '#64748b', gradTo: '#475569', desc: 'Health & activity monitor' },
];

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalUsers: 0, totalPatients: 0, totalDoctors: 0, pendingDoctors: 0,
    totalAppointments: 0, pendingAppointments: 0, completedAppointments: 0,
    totalFeedback: 0, averageRating: 0, recentUsers: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchDashboardStats(); }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await api.get('/admin/dashboard-stats');
      setStats(response.data.data);
    } catch (error) {
      toast.error('Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)' }}>
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-6 relative">
            <div className="absolute inset-0 rounded-full border-4 border-purple-500/20 border-t-purple-500 animate-spin"></div>
            <div className="absolute inset-3 rounded-full border-4 border-blue-500/10 border-b-blue-400 animate-spin" style={{ animationDuration: '1.5s', animationDirection: 'reverse' }}></div>
          </div>
          <p className="text-white font-semibold text-lg">Loading Dashboard...</p>
          <p className="text-slate-500 text-sm mt-1 animate-pulse">Fetching system statistics</p>
        </div>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Users',       value: stats.totalUsers,        icon: '👥', sub: `+${stats.recentUsers} this week`, gradFrom: '#6366f1', gradTo: '#8b5cf6', clickRoute: '/admin/users' },
    { label: 'Active Doctors',    value: stats.totalDoctors,      icon: '👨‍⚕️', sub: `${stats.totalPatients} patients`, gradFrom: '#10b981', gradTo: '#059669' },
    { label: 'Pending Approvals', value: stats.pendingDoctors,    icon: '⏳', sub: 'Click to review →', gradFrom: '#f59e0b', gradTo: '#d97706', clickRoute: '/admin/doctor-approval', alert: stats.pendingDoctors > 0 },
    { label: 'Appointments',      value: stats.totalAppointments, icon: '📅', sub: `${stats.pendingAppointments} pending`, gradFrom: '#3b82f6', gradTo: '#2563eb', clickRoute: '/admin/appointments' },
    { label: 'Completed',         value: stats.completedAppointments, icon: '✅', sub: 'All time',      gradFrom: '#14b8a6', gradTo: '#0d9488' },
    { label: 'Avg Rating',        value: `${stats.averageRating}⭐`, icon: '⭐', sub: `${stats.totalFeedback} reviews`,  gradFrom: '#ec4899', gradTo: '#db2777' },
  ];

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)' }}>
      {/* Decorative blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #7c3aed, transparent)' }}></div>
        <div className="absolute top-1/2 -left-40 w-80 h-80 rounded-full opacity-8" style={{ background: 'radial-gradient(circle, #2563eb, transparent)' }}></div>
        <div className="absolute -bottom-40 right-1/4 w-96 h-96 rounded-full opacity-8" style={{ background: 'radial-gradient(circle, #10b981, transparent)' }}></div>
      </div>

      <div className="relative z-10 p-6 lg:p-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-10 gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)' }}>🏥</div>
              <span className="text-slate-400 text-sm font-medium uppercase tracking-widest">MediConnect Admin</span>
            </div>
            <h1 className="text-4xl font-extrabold text-white tracking-tight">
              Welcome back, <span style={{ background: 'linear-gradient(90deg, #a78bfa, #60a5fa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{user?.firstName || 'Admin'}</span> 👋
            </h1>
            <p className="text-slate-400 mt-2 text-sm">Here's your complete system overview for today</p>
          </div>
          <button onClick={logout} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-400 hover:text-white transition-all" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            Logout
          </button>
        </div>

        {/* Alert Banner */}
        {stats.pendingDoctors > 0 && (
          <div className="rounded-2xl p-5 mb-8 flex items-center gap-4" style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)' }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0" style={{ background: 'rgba(245,158,11,0.2)' }}>⚠️</div>
            <div className="flex-1">
              <p className="text-white font-bold">Action Required!</p>
              <p className="text-amber-400 text-sm mt-0.5">You have <span className="font-black">{stats.pendingDoctors}</span> doctor{stats.pendingDoctors > 1 ? 's' : ''} waiting for your approval.</p>
            </div>
            <button onClick={() => navigate('/admin/doctor-approval')} className="px-5 py-2.5 rounded-xl text-sm font-bold text-white transition hover:opacity-90" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
              Review Now →
            </button>
          </div>
        )}

        {/* Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-10">
          {statCards.map((card, i) => (
            <div
              key={i}
              onClick={() => card.clickRoute && navigate(card.clickRoute)}
              className={`rounded-2xl p-5 relative overflow-hidden group transition-all duration-300 hover:scale-105 ${card.clickRoute ? 'cursor-pointer' : ''}`}
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: card.alert ? `1px solid ${card.gradFrom}60` : '1px solid rgba(255,255,255,0.08)',
                backdropFilter: 'blur(12px)',
                boxShadow: card.alert ? `0 0 20px ${card.gradFrom}30` : 'none',
              }}
            >
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" style={{ background: `linear-gradient(135deg, ${card.gradFrom}12, ${card.gradTo}08)` }}></div>
              <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl opacity-70" style={{ background: `linear-gradient(90deg, ${card.gradFrom}, ${card.gradTo})` }}></div>
              <div className="relative z-10">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-3 shadow-lg" style={{ background: `linear-gradient(135deg, ${card.gradFrom}30, ${card.gradTo}20)`, border: `1px solid ${card.gradFrom}40` }}>
                  {card.icon}
                </div>
                <p className="text-2xl font-black text-white">{card.value ?? 0}</p>
                <p className="text-xs font-bold text-slate-300 mt-0.5">{card.label}</p>
                <p className="text-xs mt-1" style={{ color: card.alert ? card.gradFrom : '#475569' }}>{card.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-5">
            <h2 className="text-white font-black text-xl">Quick Actions</h2>
            <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.06)' }}></div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-4">
            {quickActions.map((action, i) => (
              <button
                key={i}
                onClick={() => navigate(action.route)}
                className="rounded-2xl p-4 text-left group transition-all duration-300 hover:scale-105 hover:shadow-2xl"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(12px)' }}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-3 group-hover:scale-110 transition-transform shadow-lg" style={{ background: `linear-gradient(135deg, ${action.gradFrom}, ${action.gradTo})`, boxShadow: `0 4px 12px ${action.gradFrom}40` }}>
                  {action.icon}
                </div>
                <p className="text-white text-xs font-bold leading-tight">{action.label}</p>
                <p className="text-slate-600 text-xs mt-0.5 leading-tight">{action.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Bottom Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Platform Health */}
          <div className="rounded-2xl p-6" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(12px)' }}>
            <h3 className="text-white font-bold text-base mb-5">Platform Health</h3>
            {[
              { label: 'Appointment Completion', value: stats.totalAppointments > 0 ? Math.round((stats.completedAppointments / stats.totalAppointments) * 100) : 0, color: '#3b82f6', suffix: '%' },
              { label: 'Doctor Approval Rate', value: stats.totalDoctors + stats.pendingDoctors > 0 ? Math.round((stats.totalDoctors / (stats.totalDoctors + stats.pendingDoctors)) * 100) : 0, color: '#10b981', suffix: '%' },
            ].map(bar => (
              <div key={bar.label} className="mb-4">
                <div className="flex justify-between mb-1.5">
                  <span className="text-slate-400 text-xs font-medium">{bar.label}</span>
                  <span className="text-white text-xs font-bold">{bar.value}{bar.suffix}</span>
                </div>
                <div className="w-full h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                  <div className="h-2 rounded-full transition-all duration-1000" style={{ width: `${bar.value}%`, background: `linear-gradient(90deg, ${bar.color}, ${bar.color}99)`, boxShadow: `0 0 10px ${bar.color}50` }}></div>
                </div>
              </div>
            ))}
          </div>

          {/* Rating Card */}
          <div className="rounded-2xl p-6" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(12px)' }}>
            <h3 className="text-white font-bold text-base mb-5">Patient Satisfaction</h3>
            <div className="flex items-center gap-4 mb-4">
              <p className="text-6xl font-black" style={{ color: '#fbbf24' }}>{stats.averageRating}</p>
              <div>
                <div className="flex gap-0.5 mb-1">
                  {[1,2,3,4,5].map(n => (
                    <span key={n} className="text-2xl" style={{ color: n <= Math.round(stats.averageRating) ? '#fbbf24' : 'rgba(255,255,255,0.08)' }}>★</span>
                  ))}
                </div>
                <p className="text-slate-500 text-xs">out of 5.0</p>
              </div>
            </div>
            <p className="text-slate-500 text-sm">Based on <span className="text-white font-bold">{stats.totalFeedback}</span> patient reviews</p>
            <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <p className="text-slate-500 text-xs"><span className="text-emerald-400 font-bold">+{stats.recentUsers}</span> new users joined this week</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

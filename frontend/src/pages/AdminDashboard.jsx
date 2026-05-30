import { useState, useEffect } from 'react';
import api from '../services/api';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { HiOutlineUsers, HiOutlineClipboardList, HiOutlineCalendar, HiOutlineClock, HiOutlineCheck, HiOutlineX } from 'react-icons/hi';
import { formatDate, getInitials, getAvatarColor } from '../utils/helpers';
import toast from 'react-hot-toast';

const StatCard = ({ title, value, icon: Icon, color, sub }) => (
  <div className="card card-hover">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{title}</p>
        <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
      </div>
      <div className={`w-12 h-12 ${color} rounded-2xl flex items-center justify-center shadow-md`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
  </div>
);

const PIE_COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#ef4444'];

const AdminDashboard = () => {
  const [adminStats, setAdminStats] = useState(null);
  const [leaveStats, setLeaveStats] = useState(null);
  const [pendingLeaves, setPendingLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [adminRes, leaveStatsRes, pendingRes] = await Promise.all([
        api.get('/attendance/admin-stats'),
        api.get('/leave/stats'),
        api.get('/leave?status=Pending&limit=5'),
      ]);
      setAdminStats(adminRes.data.data);
      setLeaveStats(leaveStatsRes.data.data);
      setPendingLeaves(pendingRes.data.data || []);
    } catch { /* silent */ } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleStatus = async (id, status) => {
    try {
      await api.put(`/leave/${id}/status`, { status });
      toast.success(`Leave ${status}`);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  if (loading) return (
    <div className="space-y-6">
      <div className="skeleton h-8 w-64" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-28" />)}
      </div>
    </div>
  );

  const pieData = adminStats ? [
    { name: 'Present', value: adminStats.presentToday },
    { name: 'Late', value: adminStats.lateToday },
    { name: 'Absent', value: adminStats.absentToday },
  ] : [];

  const barData = leaveStats ? Object.entries(leaveStats.byType || {}).map(([name, value]) => ({ name: name.split(' ')[0], value })) : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Employees" value={adminStats?.totalEmployees || 0} icon={HiOutlineUsers} color="bg-primary-500" />
        <StatCard title="Present Today" value={adminStats?.presentToday || 0} icon={HiOutlineClipboardList} color="bg-emerald-500" />
        <StatCard title="Late Today" value={adminStats?.lateToday || 0} icon={HiOutlineClock} color="bg-amber-500" />
        <StatCard title="Absent Today" value={adminStats?.absentToday || 0} icon={HiOutlineCalendar} color="bg-red-500" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="section-title mb-4">Today's Attendance</h2>
          {pieData.every(d => d.value === 0) ? (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h2 className="section-title mb-4">Leave by Type</h2>
          {barData.every(d => d.value === 0) ? (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} barSize={32}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Leave Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Requests', value: leaveStats?.total || 0, color: 'text-gray-700 dark:text-gray-200' },
          { label: 'Pending', value: leaveStats?.pending || 0, color: 'text-amber-600' },
          { label: 'Approved', value: leaveStats?.approved || 0, color: 'text-emerald-600' },
          { label: 'Rejected', value: leaveStats?.rejected || 0, color: 'text-red-500' },
        ].map(s => (
          <div key={s.label} className="card text-center py-4">
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Pending Leave Approvals */}
      <div className="card">
        <h2 className="section-title mb-4">Pending Leave Approvals</h2>
        {pendingLeaves.length === 0 ? (
          <div className="text-center py-12">
            <HiOutlineCalendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">No pending requests</p>
          </div>
        ) : (
          <div className="space-y-3">
            {pendingLeaves.map((l) => (
              <div key={l._id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-gray-50 dark:bg-dark-700/50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full ${getAvatarColor(l.employee?.name)} flex items-center justify-center text-white text-sm font-bold flex-shrink-0`}>
                    {getInitials(l.employee?.name)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{l.employee?.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{l.leaveType} • {formatDate(l.startDate)} – {formatDate(l.endDate)} ({l.totalDays}d)</p>
                    <p className="text-xs text-gray-400 truncate max-w-xs">{l.reason}</p>
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button onClick={() => handleStatus(l._id, 'Approved')} className="btn-success text-xs px-3 py-1.5">
                    <HiOutlineCheck className="w-4 h-4" /> Approve
                  </button>
                  <button onClick={() => handleStatus(l._id, 'Rejected')} className="btn-danger text-xs px-3 py-1.5">
                    <HiOutlineX className="w-4 h-4" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;

import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { HiOutlineClipboardList, HiOutlineCalendar, HiOutlineClock, HiOutlineCheckCircle, HiOutlineLogin, HiOutlineLogout } from 'react-icons/hi';
import { formatDate } from '../utils/helpers';

const StatCard = ({ title, value, icon: Icon, color, sub }) => (
  <div className="card card-hover">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{title}</p>
        <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
      </div>
      <div className={`w-12 h-12 ${color} rounded-2xl flex items-center justify-center shadow-md flex-shrink-0`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
  </div>
);

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const [today, setToday] = useState(null);
  const [stats, setStats] = useState(null);
  const [leaveStats, setLeaveStats] = useState(null);
  const [recentLeaves, setRecentLeaves] = useState([]);
  const [checkLoading, setCheckLoading] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [todayRes, statsRes, leaveStatsRes, leavesRes] = await Promise.all([
        api.get('/attendance/today'),
        api.get('/attendance/stats'),
        api.get('/leave/stats'),
        api.get('/leave?limit=5'),
      ]);
      setToday(todayRes.data.data);
      setStats(statsRes.data.data);
      setLeaveStats(leaveStatsRes.data.data);
      setRecentLeaves(leavesRes.data.data || []);
    } catch {
      // silent fail
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleCheckIn = async () => {
    setCheckLoading(true);
    try {
      const { data } = await api.post('/attendance/checkin');
      toast.success(data.message);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-in failed');
    } finally {
      setCheckLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setCheckLoading(true);
    try {
      const { data } = await api.put('/attendance/checkout');
      toast.success(data.message);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-out failed');
    } finally {
      setCheckLoading(false);
    }
  };

  if (loading) return (
    <div className="space-y-6">
      <div className="skeleton h-8 w-64" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-28" />)}
      </div>
    </div>
  );

  const statusColor = { Present: 'bg-emerald-500', Late: 'bg-amber-500', 'Half Day': 'bg-blue-500', Absent: 'bg-red-500' };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {user?.name?.split(' ')[0]}! 👋</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        {/* Check-in/out */}
        <div className="card p-4 flex items-center gap-4 min-w-[280px]">
          <div className="flex-1">
            {today ? (
              <div>
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold text-white ${statusColor[today.status] || 'bg-gray-400'}`}>
                  ● {today.status}
                </span>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">In: {today.checkIn || '--'} {today.checkOut ? `| Out: ${today.checkOut}` : ''}</p>
                {today.workHours > 0 && <p className="text-xs text-gray-400">{today.workHours}h worked</p>}
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">Not checked in yet</p>
            )}
          </div>
          {!today ? (
            <button onClick={handleCheckIn} disabled={checkLoading} className="btn-success text-sm px-4 py-2">
              <HiOutlineLogin className="w-4 h-4" /> Check In
            </button>
          ) : !today.checkOut ? (
            <button onClick={handleCheckOut} disabled={checkLoading} className="btn-danger text-sm px-4 py-2">
              <HiOutlineLogout className="w-4 h-4" /> Check Out
            </button>
          ) : (
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-sm">✓ Done</span>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Present Days" value={stats?.present || 0} icon={HiOutlineCheckCircle} color="bg-emerald-500" sub="This month" />
        <StatCard title="Late Arrivals" value={stats?.late || 0} icon={HiOutlineClock} color="bg-amber-500" sub="This month" />
        <StatCard title="Leave Balance" value={leaveStats?.approved || 0} icon={HiOutlineCalendar} color="bg-blue-500" sub="Approved leaves" />
        <StatCard title="Work Hours" value={`${stats?.totalWorkHours || 0}h`} icon={HiOutlineClipboardList} color="bg-purple-500" sub="This month" />
      </div>

      {/* Recent Leaves */}
      <div className="card">
        <h2 className="section-title mb-4">Recent Leave Requests</h2>
        {recentLeaves.length === 0 ? (
          <div className="text-center py-12">
            <HiOutlineCalendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">No leave requests yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentLeaves.map((l) => (
              <div key={l._id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-dark-700/50 rounded-xl">
                <div>
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{l.leaveType}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(l.startDate)} – {formatDate(l.endDate)} ({l.totalDays}d)</p>
                </div>
                <span className={`badge-${l.status.toLowerCase()}`}>{l.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeDashboard;

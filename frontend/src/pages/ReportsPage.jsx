import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { exportToCSV, formatDate } from '../utils/helpers';
import toast from 'react-hot-toast';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid
} from 'recharts';
import { HiOutlineDownload } from 'react-icons/hi';

const COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#ef4444', '#8b5cf6'];

const ReportsPage = () => {
  const { isAdmin } = useAuth();
  const [attendanceStats, setAttendanceStats] = useState(null);
  const [leaveStats, setLeaveStats] = useState(null);
  const [monthlyData, setMonthlyData] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const fetchData = async () => {
    setLoading(true);
    try {
      const [attStats, lvStats, attRecords, lvRecords] = await Promise.all([
        api.get(`/attendance/stats?month=${selectedMonth}&year=${selectedYear}`),
        api.get('/leave/stats'),
        api.get(`/attendance?month=${selectedMonth}&year=${selectedYear}&limit=100`),
        api.get('/leave?limit=100'),
      ]);
      setAttendanceStats(attStats.data.data);
      setLeaveStats(lvStats.data.data);
      setAttendance(attRecords.data.data || []);
      setLeaves(lvRecords.data.data || []);

      // Build monthly trend data for last 6 months
      const months = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        months.push({
          name: d.toLocaleString('default', { month: 'short' }),
          month: d.getMonth() + 1,
          year: d.getFullYear(),
        });
      }
      const trend = await Promise.all(
        months.map(m => api.get(`/attendance/stats?month=${m.month}&year=${m.year}`).then(r => ({ name: m.name, ...r.data.data })).catch(() => ({ name: m.name, present: 0, late: 0, absent: 0 })))
      );
      setMonthlyData(trend);
    } catch { /* silent */ } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [selectedMonth, selectedYear]);

  const exportAttendance = () => {
    const rows = attendance.map(r => ({
      Employee: r.employee?.name || 'Me',
      Date: r.date,
      CheckIn: r.checkIn || '-',
      CheckOut: r.checkOut || '-',
      Status: r.status,
      Hours: r.workHours || 0,
    }));
    exportToCSV(rows, `attendance_report_${selectedMonth}_${selectedYear}`);
    toast.success('Attendance report exported!');
  };

  const exportLeaves = () => {
    const rows = leaves.map(l => ({
      Employee: l.employee?.name || 'Me',
      Type: l.leaveType,
      Start: formatDate(l.startDate),
      End: formatDate(l.endDate),
      Days: l.totalDays,
      Status: l.status,
      Reason: l.reason,
    }));
    exportToCSV(rows, 'leave_report');
    toast.success('Leave report exported!');
  };

  const pieAttData = attendanceStats ? [
    { name: 'Present', value: attendanceStats.present },
    { name: 'Late', value: attendanceStats.late },
    { name: 'Half Day', value: attendanceStats.halfDay },
    { name: 'Absent', value: attendanceStats.absent },
  ].filter(d => d.value > 0) : [];

  const pieLvData = leaveStats ? Object.entries(leaveStats.byType || {}).map(([name, value]) => ({ name, value })).filter(d => d.value > 0) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Reports & Analytics</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Insights and data exports</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportAttendance} className="btn-secondary text-sm"><HiOutlineDownload className="w-4 h-4" /> Attendance CSV</button>
          <button onClick={exportLeaves} className="btn-secondary text-sm"><HiOutlineDownload className="w-4 h-4" /> Leave CSV</button>
        </div>
      </div>

      {/* Month/Year filter */}
      <div className="card">
        <div className="flex flex-wrap gap-3">
          <div>
            <label className="label">Month</label>
            <select className="input-field w-36" value={selectedMonth} onChange={e => setSelectedMonth(+e.target.value)}>
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1}>{new Date(2000, i).toLocaleString('default', { month: 'long' })}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Year</label>
            <select className="input-field w-28" value={selectedYear} onChange={e => setSelectedYear(+e.target.value)}>
              {[2023, 2024, 2025, 2026].map(y => <option key={y}>{y}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Present', value: attendanceStats?.present || 0, color: 'text-emerald-600' },
          { label: 'Late', value: attendanceStats?.late || 0, color: 'text-amber-600' },
          { label: 'Absent', value: attendanceStats?.absent || 0, color: 'text-red-500' },
          { label: 'Work Hours', value: `${attendanceStats?.totalWorkHours || 0}h`, color: 'text-primary-600' },
        ].map(s => (
          <div key={s.label} className="card text-center">
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{s.label} this month</p>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="section-title mb-4">Attendance Breakdown</h2>
          {loading || pieAttData.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-gray-400 text-sm">{loading ? 'Loading...' : 'No data for selected period'}</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieAttData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {pieAttData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h2 className="section-title mb-4">Leave by Type</h2>
          {loading || pieLvData.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-gray-400 text-sm">{loading ? 'Loading...' : 'No leave data'}</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={pieLvData} barSize={36}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {pieLvData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 6-month trend */}
      <div className="card">
        <h2 className="section-title mb-4">6-Month Attendance Trend</h2>
        {monthlyData.length === 0 ? (
          <div className="h-52 flex items-center justify-center text-gray-400 text-sm">Loading trend data...</div>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="present" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} name="Present" />
              <Line type="monotone" dataKey="late" stroke="#f59e0b" strokeWidth={2} dot={{ r: 4 }} name="Late" />
              <Line type="monotone" dataKey="absent" stroke="#ef4444" strokeWidth={2} dot={{ r: 4 }} name="Absent" />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Leave stats */}
      <div className="card">
        <h2 className="section-title mb-4">Leave Summary</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Requests', value: leaveStats?.total || 0 },
            { label: 'Pending', value: leaveStats?.pending || 0 },
            { label: 'Approved', value: leaveStats?.approved || 0 },
            { label: 'Rejected', value: leaveStats?.rejected || 0 },
          ].map(s => (
            <div key={s.label} className="bg-gray-50 dark:bg-dark-700/50 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-gray-800 dark:text-white">{s.value}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;

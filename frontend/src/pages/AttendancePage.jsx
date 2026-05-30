import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDate, exportToCSV } from '../utils/helpers';
import toast from 'react-hot-toast';
import { HiOutlineDownload, HiOutlineLogin, HiOutlineLogout, HiOutlineFilter } from 'react-icons/hi';

const StatusBadge = ({ status }) => {
  const map = { Present: 'badge-present', Absent: 'badge-absent', Late: 'badge-late', 'Half Day': 'badge-halfday' };
  return <span className={map[status] || 'badge-present'}>{status}</span>;
};

const AttendancePage = () => {
  const { user, isAdmin } = useAuth();
  const [records, setRecords] = useState([]);
  const [today, setToday] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkLoading, setCheckLoading] = useState(false);
  const [filters, setFilters] = useState({ month: new Date().getMonth() + 1, year: new Date().getFullYear(), status: '' });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ ...filters, page, limit: 15 });
      const { data } = await api.get(`/attendance?${params}`);
      setRecords(data.data || []);
      setTotalPages(data.pages || 1);
      setTotal(data.total || 0);
    } catch { /* silent */ } finally {
      setLoading(false);
    }
  };

  const fetchToday = async () => {
    try {
      const { data } = await api.get('/attendance/today');
      setToday(data.data);
    } catch { /* silent */ }
  };

  useEffect(() => { fetchRecords(); }, [filters, page]);
  useEffect(() => { if (!isAdmin) fetchToday(); }, []);

  const handleCheckIn = async () => {
    setCheckLoading(true);
    try {
      const { data } = await api.post('/attendance/checkin');
      toast.success(data.message);
      fetchToday(); fetchRecords();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setCheckLoading(false); }
  };

  const handleCheckOut = async () => {
    setCheckLoading(true);
    try {
      const { data } = await api.put('/attendance/checkout');
      toast.success(data.message);
      fetchToday(); fetchRecords();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setCheckLoading(false); }
  };

  const handleExport = () => {
    const rows = records.map(r => ({
      Employee: r.employee?.name || user.name,
      Date: r.date,
      CheckIn: r.checkIn || '-',
      CheckOut: r.checkOut || '-',
      Status: r.status,
      WorkHours: r.workHours || 0,
    }));
    exportToCSV(rows, 'attendance');
    toast.success('Exported!');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Attendance</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">{total} records found</p>
        </div>
        <div className="flex gap-2">
          {!isAdmin && !today && (
            <button onClick={handleCheckIn} disabled={checkLoading} className="btn-success">
              <HiOutlineLogin className="w-4 h-4" /> Check In
            </button>
          )}
          {!isAdmin && today && !today.checkOut && (
            <button onClick={handleCheckOut} disabled={checkLoading} className="btn-danger">
              <HiOutlineLogout className="w-4 h-4" /> Check Out
            </button>
          )}
          <button onClick={handleExport} className="btn-secondary">
            <HiOutlineDownload className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* Today card (employee only) */}
      {!isAdmin && today && (
        <div className="card border-l-4 border-l-emerald-500">
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Today's Record</p>
          <div className="flex flex-wrap gap-6 text-sm">
            <span><span className="text-gray-500">Status:</span> <StatusBadge status={today.status} /></span>
            <span><span className="text-gray-500">Check In:</span> <strong>{today.checkIn || '--'}</strong></span>
            <span><span className="text-gray-500">Check Out:</span> <strong>{today.checkOut || '--'}</strong></span>
            {today.workHours > 0 && <span><span className="text-gray-500">Hours:</span> <strong>{today.workHours}h</strong></span>}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="card">
        <div className="flex flex-wrap gap-3 items-end">
          <div>
            <label className="label">Month</label>
            <select className="input-field w-32" value={filters.month} onChange={e => { setFilters({ ...filters, month: e.target.value }); setPage(1); }}>
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1}>{new Date(2000, i).toLocaleString('default', { month: 'long' })}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Year</label>
            <select className="input-field w-28" value={filters.year} onChange={e => { setFilters({ ...filters, year: e.target.value }); setPage(1); }}>
              {[2023, 2024, 2025, 2026].map(y => <option key={y}>{y}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input-field w-36" value={filters.status} onChange={e => { setFilters({ ...filters, status: e.target.value }); setPage(1); }}>
              <option value="">All Status</option>
              {['Present', 'Absent', 'Late', 'Half Day'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-dark-700/50 text-gray-500 dark:text-gray-400">
              <tr>
                {isAdmin && <th className="px-4 py-3 text-left font-medium">Employee</th>}
                <th className="px-4 py-3 text-left font-medium">Date</th>
                <th className="px-4 py-3 text-left font-medium">Check In</th>
                <th className="px-4 py-3 text-left font-medium">Check Out</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-left font-medium">Hours</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-700">
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i}><td colSpan={6} className="px-4 py-3"><div className="skeleton h-5" /></td></tr>
                ))
              ) : records.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-16 text-gray-400">No attendance records found</td></tr>
              ) : records.map(r => (
                <tr key={r._id} className="hover:bg-gray-50 dark:hover:bg-dark-700/30 transition-colors">
                  {isAdmin && (
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-gray-800 dark:text-gray-200">{r.employee?.name}</p>
                        <p className="text-xs text-gray-400">{r.employee?.department}</p>
                      </div>
                    </td>
                  )}
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{formatDate(r.date)}</td>
                  <td className="px-4 py-3 font-mono text-gray-700 dark:text-gray-300">{r.checkIn || '—'}</td>
                  <td className="px-4 py-3 font-mono text-gray-700 dark:text-gray-300">{r.checkOut || '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{r.workHours ? `${r.workHours}h` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-dark-700">
            <p className="text-xs text-gray-500">Page {page} of {totalPages}</p>
            <div className="flex gap-1">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 dark:border-dark-600 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-dark-700">Prev</button>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 dark:border-dark-600 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-dark-700">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendancePage;

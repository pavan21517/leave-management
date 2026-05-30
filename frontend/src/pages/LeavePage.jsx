import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDate, exportToCSV } from '../utils/helpers';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlineDownload, HiOutlineTrash, HiOutlinePencil, HiOutlineX, HiOutlineCheck } from 'react-icons/hi';

const StatusBadge = ({ status }) => {
  const map = { Pending: 'badge-pending', Approved: 'badge-approved', Rejected: 'badge-rejected' };
  return <span className={map[status] || 'badge-pending'}>{status}</span>;
};

const LEAVE_TYPES = ['Sick Leave', 'Casual Leave', 'Paid Leave', 'Emergency Leave'];

const LeaveForm = ({ initial, onClose, onSave }) => {
  const [form, setForm] = useState(initial || { leaveType: 'Sick Leave', startDate: '', endDate: '', reason: '' });
  const [loading, setLoading] = useState(false);
  const f = (k, v) => setForm({ ...form, [k]: v });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.startDate || !form.endDate || !form.reason) return toast.error('All fields required');
    if (form.reason.length < 10) return toast.error('Reason must be at least 10 characters');
    setLoading(true);
    try {
      if (initial?._id) {
        await api.put(`/leave/${initial._id}`, form);
        toast.success('Leave updated');
      } else {
        await api.post('/leave', form);
        toast.success('Leave applied successfully');
      }
      onSave();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-2xl p-6 w-full max-w-md animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">{initial?._id ? 'Edit Leave' : 'Apply Leave'}</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-dark-700 rounded-xl"><HiOutlineX className="w-5 h-5 text-gray-500" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Leave Type</label>
            <select className="input-field" value={form.leaveType} onChange={e => f('leaveType', e.target.value)}>
              {LEAVE_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Start Date</label>
              <input type="date" className="input-field" value={form.startDate} onChange={e => f('startDate', e.target.value)} min={new Date().toISOString().slice(0, 10)} />
            </div>
            <div>
              <label className="label">End Date</label>
              <input type="date" className="input-field" value={form.endDate} onChange={e => f('endDate', e.target.value)} min={form.startDate} />
            </div>
          </div>
          <div>
            <label className="label">Reason (min 10 characters)</label>
            <textarea rows={3} className="input-field resize-none" placeholder="Describe your reason..." value={form.reason} onChange={e => f('reason', e.target.value)} />
            <p className="text-xs text-gray-400 mt-1">{form.reason.length} / 10+ characters</p>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : (initial?._id ? 'Update' : 'Submit')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const AdminApprovalModal = ({ leave, onClose, onSave }) => {
  const [status, setStatus] = useState('Approved');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await api.put(`/leave/${leave._id}/status`, { status, adminNote: note });
      toast.success(`Leave ${status}`);
      onSave();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-2xl p-6 w-full max-w-md animate-fade-in">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Review Leave</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-dark-700 rounded-xl"><HiOutlineX className="w-5 h-5 text-gray-500" /></button>
        </div>
        <div className="bg-gray-50 dark:bg-dark-700/50 rounded-xl p-4 mb-4 text-sm space-y-1">
          <p><span className="text-gray-500">Employee:</span> <strong className="dark:text-white">{leave.employee?.name}</strong></p>
          <p><span className="text-gray-500">Type:</span> <strong className="dark:text-white">{leave.leaveType}</strong></p>
          <p><span className="text-gray-500">Dates:</span> <strong className="dark:text-white">{formatDate(leave.startDate)} – {formatDate(leave.endDate)} ({leave.totalDays}d)</strong></p>
          <p><span className="text-gray-500">Reason:</span> <span className="dark:text-gray-300">{leave.reason}</span></p>
        </div>
        <div className="space-y-3">
          <div>
            <label className="label">Decision</label>
            <div className="flex gap-2">
              {['Approved', 'Rejected'].map(s => (
                <button key={s} onClick={() => setStatus(s)} className={`flex-1 py-2 rounded-xl text-sm font-semibold border transition-all ${status === s ? (s === 'Approved' ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-red-500 text-white border-red-500') : 'border-gray-200 dark:border-dark-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-700'}`}>
                  {s === 'Approved' ? '✓ Approve' : '✕ Reject'}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">Admin Note (optional)</label>
            <textarea rows={2} className="input-field resize-none" placeholder="Optional note..." value={note} onChange={e => setNote(e.target.value)} />
          </div>
          <div className="flex gap-3">
            <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleSubmit} disabled={loading} className={`flex-1 ${status === 'Approved' ? 'btn-success' : 'btn-danger'}`}>
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : `Submit ${status}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const LeavePage = () => {
  const { isAdmin } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [reviewing, setReviewing] = useState(null);
  const [filters, setFilters] = useState({ status: '', leaveType: '' });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ ...filters, page, limit: 10 });
      const { data } = await api.get(`/leave?${params}`);
      setLeaves(data.data || []);
      setTotalPages(data.pages || 1);
      setTotal(data.total || 0);
    } catch { /* silent */ } finally { setLoading(false); }
  };

  useEffect(() => { fetchLeaves(); }, [filters, page]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this leave request?')) return;
    try {
      await api.delete(`/leave/${id}`);
      toast.success('Deleted');
      fetchLeaves();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleExport = () => {
    const rows = leaves.map(l => ({ Employee: l.employee?.name, Type: l.leaveType, Start: formatDate(l.startDate), End: formatDate(l.endDate), Days: l.totalDays, Status: l.status, Reason: l.reason }));
    exportToCSV(rows, 'leaves');
    toast.success('Exported!');
  };

  return (
    <div className="space-y-6">
      {(showForm || editing) && <LeaveForm initial={editing} onClose={() => { setShowForm(false); setEditing(null); }} onSave={() => { setShowForm(false); setEditing(null); fetchLeaves(); }} />}
      {reviewing && <AdminApprovalModal leave={reviewing} onClose={() => setReviewing(null)} onSave={() => { setReviewing(null); fetchLeaves(); }} />}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Leave Requests</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">{total} total requests</p>
        </div>
        <div className="flex gap-2">
          {!isAdmin && <button onClick={() => setShowForm(true)} className="btn-primary"><HiOutlinePlus className="w-4 h-4" /> Apply Leave</button>}
          <button onClick={handleExport} className="btn-secondary"><HiOutlineDownload className="w-4 h-4" /> Export</button>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-wrap gap-3">
          <div>
            <label className="label">Status</label>
            <select className="input-field w-36" value={filters.status} onChange={e => { setFilters({ ...filters, status: e.target.value }); setPage(1); }}>
              <option value="">All Status</option>
              {['Pending', 'Approved', 'Rejected'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Leave Type</label>
            <select className="input-field w-44" value={filters.leaveType} onChange={e => { setFilters({ ...filters, leaveType: e.target.value }); setPage(1); }}>
              <option value="">All Types</option>
              {LEAVE_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Leave Cards / Table */}
      <div className="space-y-3">
        {loading ? (
          [...Array(5)].map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl" />)
        ) : leaves.length === 0 ? (
          <div className="card text-center py-16">
            <p className="text-5xl mb-4">📅</p>
            <p className="text-gray-400 font-medium">No leave requests found</p>
            {!isAdmin && <button onClick={() => setShowForm(true)} className="btn-primary mt-4 mx-auto">Apply for Leave</button>}
          </div>
        ) : leaves.map(l => (
          <div key={l._id} className="card card-hover">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  {isAdmin && <span className="font-semibold text-gray-800 dark:text-gray-200">{l.employee?.name} •</span>}
                  <span className="font-semibold text-gray-800 dark:text-gray-200">{l.leaveType}</span>
                  <StatusBadge status={l.status} />
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  {formatDate(l.startDate)} — {formatDate(l.endDate)} <span className="font-medium text-primary-600 dark:text-primary-400">({l.totalDays} day{l.totalDays > 1 ? 's' : ''})</span>
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1">{l.reason}</p>
                {l.adminNote && <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">Admin note: {l.adminNote}</p>}
              </div>
              <div className="flex gap-2 flex-shrink-0">
                {isAdmin && l.status === 'Pending' && (
                  <button onClick={() => setReviewing(l)} className="btn-primary text-sm px-3 py-1.5">Review</button>
                )}
                {!isAdmin && l.status === 'Pending' && (
                  <>
                    <button onClick={() => setEditing(l)} className="btn-secondary text-sm px-3 py-1.5"><HiOutlinePencil className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(l._id)} className="btn-danger text-sm px-3 py-1.5"><HiOutlineTrash className="w-4 h-4" /></button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary text-sm px-4 py-2 disabled:opacity-40">Prev</button>
          <span className="text-sm text-gray-500 dark:text-gray-400">Page {page} / {totalPages}</span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-secondary text-sm px-4 py-2 disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
};

export default LeavePage;

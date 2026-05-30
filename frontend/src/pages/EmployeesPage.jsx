import { useState, useEffect } from 'react';
import api from '../services/api';
import useDebounce from '../hooks/useDebounce';
import { exportToCSV, getInitials, getAvatarColor, formatDate } from '../utils/helpers';
import toast from 'react-hot-toast';
import { HiOutlineSearch, HiOutlineDownload, HiOutlineTrash, HiOutlineUsers } from 'react-icons/hi';

const EmployeesPage = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [departments, setDepartments] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const debouncedSearch = useDebounce(search, 400);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10, ...(debouncedSearch && { search: debouncedSearch }), ...(department && { department }) });
      const { data } = await api.get(`/employees?${params}`);
      setEmployees(data.data || []);
      setTotalPages(data.pages || 1);
      setTotal(data.total || 0);
    } catch { /* silent */ } finally { setLoading(false); }
  };

  const fetchDepts = async () => {
    try {
      const { data } = await api.get('/employees/departments');
      setDepartments(data.data || []);
    } catch { /* silent */ }
  };

  useEffect(() => { fetchDepts(); }, []);
  useEffect(() => { setPage(1); }, [debouncedSearch, department]);
  useEffect(() => { fetchEmployees(); }, [debouncedSearch, department, page]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this employee?')) return;
    try {
      await api.delete(`/employees/${id}`);
      toast.success('Employee deleted');
      fetchEmployees();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleExport = () => {
    const rows = employees.map(e => ({
      Name: e.name, Email: e.email, Department: e.department,
      Position: e.position, Role: e.role, Joined: formatDate(e.joinDate),
    }));
    exportToCSV(rows, 'employees');
    toast.success('Exported!');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Employees</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">{total} employees registered</p>
        </div>
        <button onClick={handleExport} className="btn-secondary">
          <HiOutlineDownload className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Search & Filter */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input type="text" placeholder="Search by name or email..." className="input-field pl-10 w-full" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="input-field w-full sm:w-48" value={department} onChange={e => setDepartment(e.target.value)}>
            <option value="">All Departments</option>
            {departments.map(d => <option key={d}>{d}</option>)}
          </select>
        </div>
      </div>

      {/* Employee Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-dark-700/50 text-gray-500 dark:text-gray-400">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Employee</th>
                <th className="px-4 py-3 text-left font-medium">Department</th>
                <th className="px-4 py-3 text-left font-medium">Position</th>
                <th className="px-4 py-3 text-left font-medium">Role</th>
                <th className="px-4 py-3 text-left font-medium">Joined</th>
                <th className="px-4 py-3 text-left font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-700">
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i}><td colSpan={6} className="px-4 py-3"><div className="skeleton h-5" /></td></tr>
                ))
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-16">
                    <HiOutlineUsers className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-400 text-sm">No employees found</p>
                  </td>
                </tr>
              ) : employees.map(emp => (
                <tr key={emp._id} className="hover:bg-gray-50 dark:hover:bg-dark-700/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full ${getAvatarColor(emp.name)} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
                        {emp.avatar ? <img src={emp.avatar} alt="" className="w-full h-full object-cover rounded-full" /> : getInitials(emp.name)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800 dark:text-gray-200">{emp.name}</p>
                        <p className="text-xs text-gray-400">{emp.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{emp.department}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{emp.position || '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${emp.role === 'admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'}`}>{emp.role}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400 text-xs">{formatDate(emp.joinDate)}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleDelete(emp._id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                      <HiOutlineTrash className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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

export default EmployeesPage;

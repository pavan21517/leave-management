import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { HiOutlineUser, HiOutlineMail, HiOutlineOfficeBuilding, HiOutlinePhone, HiOutlineBriefcase, HiOutlineLockClosed } from 'react-icons/hi';
import { getInitials, getAvatarColor } from '../utils/helpers';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    department: user?.department || '',
    position: user?.position || '',
    phone: user?.phone || '',
    avatar: user?.avatar || '',
  });
  const [passForm, setPassForm] = useState({ password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [passLoading, setPassLoading] = useState(false);
  const f = (k, v) => setForm({ ...form, [k]: v });

  const departments = ['Engineering', 'HR', 'Finance', 'Marketing', 'Sales', 'Operations', 'Design', 'General'];

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.put('/auth/profile', form);
      updateUser(data.data);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setLoading(false); }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passForm.password.length < 6) return toast.error('Password must be at least 6 characters');
    if (passForm.password !== passForm.confirmPassword) return toast.error('Passwords do not match');
    setPassLoading(true);
    try {
      await api.put('/auth/profile', { password: passForm.password });
      toast.success('Password changed!');
      setPassForm({ password: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally { setPassLoading(false); }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="page-title">My Profile</h1>

      {/* Avatar & Info */}
      <div className="card flex flex-col sm:flex-row items-center gap-6">
        <div className="relative">
          <div className={`w-24 h-24 rounded-2xl ${getAvatarColor(user?.name)} flex items-center justify-center text-white text-3xl font-bold shadow-lg`}>
            {user?.avatar ? <img src={user.avatar} alt="" className="w-full h-full object-cover rounded-2xl" /> : getInitials(user?.name)}
          </div>
          <div className="absolute -bottom-2 -right-2 w-7 h-7 bg-primary-500 rounded-full flex items-center justify-center border-2 border-white dark:border-dark-800">
            <span className="text-white text-xs">✏️</span>
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{user?.name}</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">{user?.email}</p>
          <div className="flex gap-2 mt-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400 capitalize">{user?.role}</span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-600 dark:bg-dark-700 dark:text-gray-300">{user?.department}</span>
          </div>
        </div>
      </div>

      {/* Avatar URL */}
      <div className="card">
        <h3 className="section-title mb-4">Avatar URL</h3>
        <div className="relative">
          <HiOutlineUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input type="url" className="input-field pl-10" placeholder="https://example.com/avatar.jpg" value={form.avatar} onChange={e => f('avatar', e.target.value)} />
        </div>
        <p className="text-xs text-gray-400 mt-1">Paste a direct image URL to set your avatar</p>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSave} className="card space-y-4">
        <h3 className="section-title">Personal Information</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Full Name</label>
            <div className="relative">
              <HiOutlineUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input type="text" className="input-field pl-10" value={form.name} onChange={e => f('name', e.target.value)} />
            </div>
          </div>
          <div>
            <label className="label">Email</label>
            <div className="relative">
              <HiOutlineMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input type="email" className="input-field pl-10 opacity-60 cursor-not-allowed" value={user?.email} disabled />
            </div>
          </div>
          <div>
            <label className="label">Department</label>
            <div className="relative">
              <HiOutlineOfficeBuilding className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <select className="input-field pl-9" value={form.department} onChange={e => f('department', e.target.value)}>
                {departments.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Position</label>
            <div className="relative">
              <HiOutlineBriefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input type="text" className="input-field pl-10" placeholder="e.g. Senior Developer" value={form.position} onChange={e => f('position', e.target.value)} />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="label">Phone</label>
            <div className="relative">
              <HiOutlinePhone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input type="tel" className="input-field pl-10" placeholder="+91 98765 43210" value={form.phone} onChange={e => f('phone', e.target.value)} />
            </div>
          </div>
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Save Changes'}
          </button>
        </div>
      </form>

      {/* Change Password */}
      <form onSubmit={handleChangePassword} className="card space-y-4">
        <h3 className="section-title">Change Password</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">New Password</label>
            <div className="relative">
              <HiOutlineLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input type="password" className="input-field pl-10" placeholder="Min 6 characters" value={passForm.password} onChange={e => setPassForm({ ...passForm, password: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Confirm New Password</label>
            <div className="relative">
              <HiOutlineLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input type="password" className="input-field pl-10" placeholder="Repeat password" value={passForm.confirmPassword} onChange={e => setPassForm({ ...passForm, confirmPassword: e.target.value })} />
            </div>
          </div>
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={passLoading} className="btn-secondary">
            {passLoading ? <div className="w-4 h-4 border-2 border-gray-600 border-t-transparent rounded-full animate-spin" /> : 'Change Password'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfilePage;

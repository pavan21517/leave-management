import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineUser, HiOutlineEye, HiOutlineEyeOff, HiOutlineOfficeBuilding } from 'react-icons/hi';

const RegisterPage = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'employee', department: 'Engineering' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState([]);
  const { login } = useAuth();
  const navigate = useNavigate();

  const departments = ['Engineering', 'HR', 'Finance', 'Marketing', 'Sales', 'Operations', 'Design', 'General'];

  const passwordRules = [
    { label: 'At least 8 characters',      test: (p) => p.length >= 8 },
    { label: 'At least 1 uppercase letter', test: (p) => /[A-Z]/.test(p) },
    { label: 'At least 1 special character (@$!%*?&#^_-)', test: (p) => /[@$!%*?&#^_\-]/.test(p) },
  ];

  const validatePassword = (password) => {
    return passwordRules.filter(rule => !rule.test(password)).map(rule => rule.label);
  };

  const handlePasswordChange = (val) => {
    setForm({ ...form, password: val });
    setPasswordErrors(val ? validatePassword(val) : []);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.email || !form.password || !form.confirmPassword) {
      return toast.error('Please fill all fields');
    }

    const errors = validatePassword(form.password);
    if (errors.length > 0) {
      return toast.error(`Password must have: ${errors.join(', ')}`);
    }

    if (form.password !== form.confirmPassword) {
      return toast.error('Passwords do not match');
    }

    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', {
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        department: form.department,
      });
      login(data.data);
      toast.success('Account created successfully! 🎉');
      // Redirect to login after successful registration
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const f = (field, val) => setForm({ ...form, [field]: val });

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Create account</h2>
      <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">Join your team's HR management system</p>
      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Full Name */}
        <div>
          <label className="label">Full Name</label>
          <div className="relative">
            <HiOutlineUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              id="reg-name"
              type="text"
              placeholder="John Doe"
              value={form.name}
              onChange={e => f('name', e.target.value)}
              className="input-field pl-10"
            />
          </div>
        </div>

        {/* Email */}
        <div>
          <label className="label">Email Address</label>
          <div className="relative">
            <HiOutlineMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              id="reg-email"
              type="email"
              placeholder="you@company.com"
              value={form.email}
              onChange={e => f('email', e.target.value)}
              className="input-field pl-10"
            />
          </div>
        </div>

        {/* Role & Department */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Role</label>
            <select
              id="reg-role"
              value={form.role}
              onChange={e => f('role', e.target.value)}
              className="input-field"
            >
              <option value="employee">Employee</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div>
            <label className="label">Department</label>
            <div className="relative">
              <HiOutlineOfficeBuilding className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <select
                id="reg-dept"
                value={form.department}
                onChange={e => f('department', e.target.value)}
                className="input-field pl-9"
              >
                {departments.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Password */}
        <div>
          <label className="label">Password</label>
          <div className="relative">
            <HiOutlineLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              id="reg-password"
              type={showPass ? 'text' : 'password'}
              placeholder="Min 8 characters"
              value={form.password}
              onChange={e => handlePasswordChange(e.target.value)}
              className="input-field pl-10 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
            >
              {showPass ? <HiOutlineEyeOff className="w-5 h-5" /> : <HiOutlineEye className="w-5 h-5" />}
            </button>
          </div>

          {/* Live password strength hints */}
          {form.password.length > 0 && (
            <ul className="mt-2 space-y-1">
              {passwordRules.map(rule => {
                const passed = rule.test(form.password);
                return (
                  <li
                    key={rule.label}
                    className={`text-xs flex items-center gap-1 ${passed ? 'text-green-500' : 'text-red-500'}`}
                  >
                    <span>{passed ? '✓' : '✗'}</span>
                    {rule.label}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label className="label">Confirm Password</label>
          <div className="relative">
            <HiOutlineLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              id="reg-confirm"
              type="password"
              placeholder="Repeat password"
              value={form.confirmPassword}
              onChange={e => f('confirmPassword', e.target.value)}
              className="input-field pl-10"
            />
          </div>
          {/* Confirm match hint */}
          {form.confirmPassword.length > 0 && (
            <p className={`text-xs mt-1 ${form.password === form.confirmPassword ? 'text-green-500' : 'text-red-500'}`}>
              {form.password === form.confirmPassword ? '✓ Passwords match' : '✗ Passwords do not match'}
            </p>
          )}
        </div>

        {/* Submit */}
        <button
          id="reg-submit"
          type="submit"
          disabled={loading}
          className="btn-primary w-full py-3"
        >
          {loading
            ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
            : 'Create Account'
          }
        </button>
      </form>

      <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-primary-600 hover:text-primary-700 font-semibold">Sign in</Link>
      </p>
    </div>
  );
};

export default RegisterPage;
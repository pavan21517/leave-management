import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  HiOutlineHome, HiOutlineClipboardList, HiOutlineCalendar, HiOutlineChartBar,
  HiOutlineUsers, HiOutlineUser, HiOutlineCog, HiOutlineLogout,
  HiOutlineSun, HiOutlineMoon, HiOutlineMenuAlt2, HiX
} from 'react-icons/hi';
import { getInitials, getAvatarColor } from '../utils/helpers';

const NavItem = ({ to, icon: Icon, label, onClick }) => (
  <NavLink
    to={to}
    onClick={onClick}
    className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
  >
    <Icon className="w-5 h-5 flex-shrink-0" />
    <span>{label}</span>
  </NavLink>
);

const Sidebar = ({ open, onClose }) => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const employeeLinks = [
    { to: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
    { to: '/attendance', icon: HiOutlineClipboardList, label: 'Attendance' },
    { to: '/leave', icon: HiOutlineCalendar, label: 'Leave Requests' },
    { to: '/reports', icon: HiOutlineChartBar, label: 'Reports' },
    { to: '/profile', icon: HiOutlineUser, label: 'Profile' },
  ];

  const adminLinks = [
    { to: '/admin', icon: HiOutlineHome, label: 'Dashboard' },
    { to: '/admin/employees', icon: HiOutlineUsers, label: 'Employees' },
    { to: '/admin/attendance', icon: HiOutlineClipboardList, label: 'Attendance' },
    { to: '/admin/leave', icon: HiOutlineCalendar, label: 'Leave Requests' },
    { to: '/admin/reports', icon: HiOutlineChartBar, label: 'Reports' },
    { to: '/profile', icon: HiOutlineUser, label: 'Profile' },
  ];

  const links = isAdmin ? adminLinks : employeeLinks;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={onClose} />}
      <aside className={`fixed left-0 top-0 h-full w-64 bg-white dark:bg-dark-800 border-r border-gray-100 dark:border-dark-700 z-40 flex flex-col transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        {/* Logo */}
        <div className="p-6 border-b border-gray-100 dark:border-dark-700">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-md">
              <HiOutlineUsers className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-gray-900 dark:text-white text-sm leading-none">HR Manager</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 capitalize">{user?.role}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto scrollbar-hide">
          {links.map((l) => (
            <NavItem key={l.to} to={l.to} icon={l.icon} label={l.label} onClick={onClose} />
          ))}
        </nav>

        {/* User footer */}
        <div className="p-4 border-t border-gray-100 dark:border-dark-700">
          <div className="flex items-center gap-3 mb-3">
            <div className={`w-9 h-9 rounded-full ${getAvatarColor(user?.name)} flex items-center justify-center text-white text-sm font-bold flex-shrink-0`}>
              {user?.avatar ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover rounded-full" /> : getInitials(user?.name)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 truncate">{user?.name}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.email}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full sidebar-link text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600">
            <HiOutlineLogout className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

const MainLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { dark, toggle } = useTheme();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Topbar */}
        <header className="sticky top-0 z-20 bg-white/80 dark:bg-dark-800/80 backdrop-blur-md border-b border-gray-100 dark:border-dark-700 px-4 lg:px-6 h-16 flex items-center justify-between">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-dark-700 text-gray-600 dark:text-gray-400">
            <HiOutlineMenuAlt2 className="w-6 h-6" />
          </button>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-3">
            <button onClick={toggle} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-dark-700 text-gray-600 dark:text-gray-400 transition-colors">
              {dark ? <HiOutlineSun className="w-5 h-5" /> : <HiOutlineMoon className="w-5 h-5" />}
            </button>
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full ${getAvatarColor(user?.name)} flex items-center justify-center text-white text-xs font-bold`}>
                {user?.avatar ? <img src={user.avatar} alt="" className="w-full h-full object-cover rounded-full" /> : getInitials(user?.name)}
              </div>
              <span className="hidden sm:block text-sm font-medium text-gray-700 dark:text-gray-300">{user?.name}</span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-6 animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
};

export default MainLayout;

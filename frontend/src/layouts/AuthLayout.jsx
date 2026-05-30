import { HiOutlineUsers } from 'react-icons/hi';

const AuthLayout = ({ children }) => (
  <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-indigo-900 flex items-center justify-center p-4">
    <div className="w-full max-w-md">
      {/* Logo */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 mb-4 shadow-2xl">
          <HiOutlineUsers className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-white">HR Manager</h1>
        <p className="text-primary-200 mt-1 text-sm">Employee Attendance & Leave System</p>
      </div>
      <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-2xl p-8">
        {children}
      </div>
      <p className="text-center text-primary-300 text-xs mt-6">© 2024 HR Manager. All rights reserved.</p>
    </div>
  </div>
);

export default AuthLayout;

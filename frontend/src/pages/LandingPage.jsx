import { Link } from 'react-router-dom';
import { HiOutlineUsers, HiOutlineClipboardList, HiOutlineCalendar, HiOutlineChartBar, HiOutlineShieldCheck, HiArrowRight } from 'react-icons/hi';

const Feature = ({ icon: Icon, title, desc, color }) => (
  <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6 hover:bg-white/20 transition-all duration-300 hover:-translate-y-1">
    <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center mb-4 shadow-lg`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
    <h3 className="text-white font-semibold text-lg mb-2">{title}</h3>
    <p className="text-primary-200 text-sm leading-relaxed">{desc}</p>
  </div>
);

const LandingPage = () => (
  <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-indigo-900">
    {/* Navbar */}
    <nav className="flex items-center justify-between px-6 lg:px-16 py-5">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl flex items-center justify-center">
          <HiOutlineUsers className="w-5 h-5 text-white" />
        </div>
        <span className="text-white font-bold text-xl">HR Manager</span>
      </div>
      <div className="flex items-center gap-3">
        <Link to="/login" className="text-primary-200 hover:text-white font-medium text-sm transition-colors px-4 py-2">Sign In</Link>
        <Link to="/register" className="bg-white text-primary-700 font-semibold px-5 py-2.5 rounded-xl hover:bg-primary-50 transition-all shadow-lg text-sm">Get Started</Link>
      </div>
    </nav>

    {/* Hero */}
    <section className="text-center px-6 pt-16 pb-24 max-w-4xl mx-auto">
      <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-primary-200 text-xs font-medium mb-8 backdrop-blur-sm">
        <HiOutlineShieldCheck className="w-4 h-4" />
        Enterprise-grade HR Management
      </div>
      <h1 className="text-5xl lg:text-7xl font-bold text-white leading-tight mb-6">
        Manage Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-300 to-indigo-300">Team's HR</span> Effortlessly
      </h1>
      <p className="text-primary-200 text-lg lg:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
        Track attendance, manage leave requests, and gain powerful analytics — all in one beautiful, modern platform.
      </p>
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link to="/register" className="inline-flex items-center gap-2 bg-white text-primary-700 font-bold px-8 py-4 rounded-2xl hover:bg-primary-50 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5 text-sm">
          Start Free Today <HiArrowRight className="w-4 h-4" />
        </Link>
        <Link to="/login" className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white font-semibold px-8 py-4 rounded-2xl hover:bg-white/20 transition-all text-sm backdrop-blur-sm">
          Sign In to Dashboard
        </Link>
      </div>
    </section>

    {/* Stats */}
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto px-6 mb-20">
      {[
        { n: '99.9%', l: 'Uptime' }, { n: '10K+', l: 'Employees' }, { n: '500+', l: 'Companies' }, { n: '24/7', l: 'Support' }
      ].map(s => (
        <div key={s.l} className="text-center bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-5">
          <div className="text-3xl font-bold text-white">{s.n}</div>
          <div className="text-primary-300 text-sm mt-1">{s.l}</div>
        </div>
      ))}
    </section>

    {/* Features */}
    <section className="max-w-6xl mx-auto px-6 pb-24">
      <h2 className="text-3xl font-bold text-white text-center mb-3">Everything you need</h2>
      <p className="text-primary-300 text-center mb-12 text-sm">A complete HR solution, built for modern teams</p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Feature icon={HiOutlineClipboardList} title="Attendance Tracking" desc="Real-time check-in/out, late tracking, work hours and monthly reports." color="bg-blue-500" />
        <Feature icon={HiOutlineCalendar} title="Leave Management" desc="Apply, approve and track all leave types with an intuitive workflow." color="bg-emerald-500" />
        <Feature icon={HiOutlineChartBar} title="Analytics & Reports" desc="Beautiful charts and CSV exports for data-driven HR decisions." color="bg-purple-500" />
        <Feature icon={HiOutlineUsers} title="Employee Directory" desc="Search, filter and manage your entire workforce from one place." color="bg-orange-500" />
      </div>
    </section>

    {/* CTA */}
    <section className="text-center px-6 pb-20">
      <div className="max-w-2xl mx-auto bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-12">
        <h2 className="text-3xl font-bold text-white mb-4">Ready to get started?</h2>
        <p className="text-primary-200 mb-8 text-sm">Join thousands of HR teams already using HR Manager</p>
        <Link to="/register" className="inline-flex items-center gap-2 bg-white text-primary-700 font-bold px-8 py-4 rounded-2xl hover:bg-primary-50 transition-all shadow-xl text-sm">
          Create Free Account <HiArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  </div>
);

export default LandingPage;

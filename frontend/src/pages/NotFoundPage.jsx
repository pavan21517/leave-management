import { Link } from 'react-router-dom';
import { HiOutlineHome, HiOutlineEmojiSad } from 'react-icons/hi';

const NotFoundPage = () => (
  <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-indigo-900 flex items-center justify-center px-6">
    <div className="text-center">
      <div className="text-9xl font-black text-white/20 mb-4">404</div>
      <HiOutlineEmojiSad className="w-20 h-20 text-primary-300 mx-auto mb-6" />
      <h1 className="text-4xl font-bold text-white mb-3">Page Not Found</h1>
      <p className="text-primary-300 mb-8 max-w-md mx-auto">The page you're looking for doesn't exist or has been moved.</p>
      <Link to="/" className="inline-flex items-center gap-2 bg-white text-primary-700 font-bold px-8 py-4 rounded-2xl hover:bg-primary-50 transition-all shadow-xl">
        <HiOutlineHome className="w-5 h-5" /> Go Home
      </Link>
    </div>
  </div>
);

export default NotFoundPage;

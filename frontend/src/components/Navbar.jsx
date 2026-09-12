import { useState, useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AuthContext } from '../context/AuthContext';
import API from '../services/api';
import AdminQueriesModal from './AdminQueriesModal';
import AdminAnalyticsModal from './AdminAnalyticsModal';
import ContactModal from './ContactModal';
import { BookOpen, LogOut, User, ShieldCheck, Mail, HelpCircle, Menu, X, BarChart3 } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isAdminInboxOpen, setIsAdminInboxOpen] = useState(false);
  const [isAdminAnalyticsOpen, setIsAdminAnalyticsOpen] = useState(false);
  const [isQueryModalOpen, setIsQueryModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnreadQueries = async () => {
    if (user?.role === 'admin') {
      try {
        const res = await API.get('/contact');
        const unread = res.data.filter((q) => q.status === 'unread').length;
        setUnreadCount(unread);
      } catch (err) {
        console.error('Error fetching unread count', err);
      }
    }
  };

  useEffect(() => {
    fetchUnreadQueries();

    const handleQueryUpdate = () => {
      fetchUnreadQueries();
    };

    window.addEventListener('queryUpdated', handleQueryUpdate);
    const interval = setInterval(fetchUnreadQueries, 10000);

    return () => {
      window.removeEventListener('queryUpdated', handleQueryUpdate);
      clearInterval(interval);
    };
  }, [user]);

  const handleLogout = async () => {
    const isUserAdmin = user?.role === 'admin';
    try {
      await API.post('/auth/logout');
    } catch (err) {
      console.warn('Logout log warning:', err.message);
    }
    localStorage.removeItem('user');
    toast.success(isUserAdmin ? 'Admin logged out successfully!' : 'User logged out successfully!');
    window.location.href = '/';
  };

  return (
    <>
      <nav className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur-xl border-b border-slate-800 px-3 sm:px-6 py-3 sm:py-4 shadow-xl">
        <div className="max-w-7xl mx-auto flex justify-between items-center gap-2 sm:gap-3">
          <Link to="/dashboard" className="flex items-center gap-2 sm:gap-3 group shrink-0">
            <div className="p-2 sm:p-2.5 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl sm:rounded-2xl shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <BookOpen className="w-4.5 h-4.5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div>
              <h1 className="font-extrabold text-sm sm:text-xl text-white tracking-wide leading-none">JIM Exam Vault</h1>
              <p className="hidden sm:block text-xs text-slate-400 mt-1 whitespace-nowrap">Jagran Student Resource Vault</p>
            </div>
          </Link>

          {user && (
            <>
              {/* Desktop Navigation */}
              <div className="hidden md:flex items-center gap-3">
                {user.role !== 'admin' && (
                  <button
                    onClick={() => setIsQueryModalOpen(true)}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/30 text-sm font-semibold text-blue-300 hover:text-white transition shadow-sm"
                  >
                    <HelpCircle className="w-4 h-4 text-blue-400 shrink-0" />
                    <span>Ask Query</span>
                  </button>
                )}

                {user.role === 'admin' && (
                  <>
                    <button
                      onClick={() => setIsAdminAnalyticsOpen(true)}
                      className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-purple-600/15 hover:bg-purple-600/25 border border-purple-500/30 text-sm font-semibold text-purple-300 hover:text-white transition shadow-sm"
                    >
                      <BarChart3 className="w-4 h-4 text-purple-400 shrink-0" />
                      <span>Activity Analytics</span>
                    </button>

                    <button
                      onClick={() => setIsAdminInboxOpen(true)}
                      className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700/80 border border-slate-700 text-sm font-semibold text-slate-200 hover:text-white transition relative"
                    >
                      <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                      <span>Student Inbox</span>
                      {unreadCount > 0 && (
                        <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full animate-pulse">
                          {unreadCount}
                        </span>
                      )}
                    </button>
                  </>
                )}

                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-700/80">
                  <User className="w-4 h-4 text-blue-400 shrink-0" />
                  <span className="text-sm font-semibold text-slate-200">{user.username || user.name}</span>
                  {user.role === 'admin' && (
                    <span className="flex items-center gap-1 text-[10px] uppercase font-bold bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full border border-amber-500/30">
                      <ShieldCheck className="w-3 h-3" /> Admin
                    </span>
                  )}
                </div>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-300 hover:text-red-400 bg-slate-800 hover:bg-slate-700/80 rounded-xl border border-slate-700 hover:border-red-500/30 transition shadow-sm"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span>Logout</span>
                </button>
              </div>

              {/* Mobile Hamburger Toggle Button */}
              <div className="flex items-center md:hidden">
                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white transition"
                  aria-label="Toggle Menu"
                >
                  {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>
            </>
          )}
        </div>

        {/* Mobile Dropdown Drawer */}
        {user && isMobileMenuOpen && (
          <div className="md:hidden mt-3 pt-3 border-t border-slate-800 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="flex items-center justify-center gap-2.5 p-3 rounded-2xl bg-slate-900/90 border border-slate-800 text-center">
              <User className="w-5 h-5 text-blue-400 shrink-0" />
              <span className="text-sm font-semibold text-slate-100">{user.username || user.name}</span>
              {user.role === 'admin' && (
                <span className="flex items-center gap-1 text-[10px] uppercase font-bold bg-amber-500/20 text-amber-400 px-2.5 py-1 rounded-full border border-amber-500/30">
                  <ShieldCheck className="w-3 h-3" /> Admin
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2">
              {user.role !== 'admin' && (
                <button
                  onClick={() => {
                    setIsQueryModalOpen(true);
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-blue-600/15 hover:bg-blue-600/25 border border-blue-500/30 text-sm font-semibold text-blue-300 transition"
                >
                  <HelpCircle className="w-4 h-4 text-blue-400" />
                  <span>Ask Query / Request Paper</span>
                </button>
              )}

              {user.role === 'admin' && (
                <>
                  <button
                    onClick={() => {
                      setIsAdminAnalyticsOpen(true);
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-purple-600/15 border border-purple-500/30 text-sm font-semibold text-purple-300 transition"
                  >
                    <BarChart3 className="w-4 h-4 text-purple-400" />
                    <span>Activity Analytics</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsAdminInboxOpen(true);
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900 border border-slate-700 text-sm font-semibold text-slate-200 transition relative"
                  >
                    <Mail className="w-4 h-4 text-blue-400" />
                    <span>Student Inbox</span>
                    {unreadCount > 0 && (
                      <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse ml-1">
                        {unreadCount} new
                      </span>
                    )}
                  </button>
                </>
              )}

              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-red-400 bg-red-500/10 hover:bg-red-500/20 rounded-xl border border-red-500/20 transition"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Student Query Modal */}
      <ContactModal
        isOpen={isQueryModalOpen}
        onClose={() => setIsQueryModalOpen(false)}
      />

      {/* Admin Queries Inbox Modal */}
      <AdminQueriesModal
        isOpen={isAdminInboxOpen}
        onClose={() => {
          setIsAdminInboxOpen(false);
          fetchUnreadQueries();
        }}
      />

      {/* Admin Activity Analytics Modal */}
      <AdminAnalyticsModal
        isOpen={isAdminAnalyticsOpen}
        onClose={() => setIsAdminAnalyticsOpen(false)}
      />
    </>
  );
};

export default Navbar;

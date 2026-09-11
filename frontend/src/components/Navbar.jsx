import { useState, useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import API from '../services/api';
import AdminQueriesModal from './AdminQueriesModal';
import ContactModal from './ContactModal';
import { BookOpen, LogOut, User, ShieldCheck, Mail, HelpCircle } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isAdminInboxOpen, setIsAdminInboxOpen] = useState(false);
  const [isQueryModalOpen, setIsQueryModalOpen] = useState(false);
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
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <nav className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur-xl border-b border-slate-800 px-3 sm:px-6 py-3 sm:py-4 shadow-xl">
        <div className="max-w-7xl mx-auto flex justify-between items-center gap-2">
          <Link to="/dashboard" className="flex items-center gap-2.5 sm:gap-3 group shrink-0">
            <div className="p-2 sm:p-2.5 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl sm:rounded-2xl shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div>
              <h1 className="font-extrabold text-base sm:text-xl text-white tracking-wide leading-none">JIM Exam Vault</h1>
              <p className="text-[11px] sm:text-xs text-slate-300">Jagran Student Resource Vault</p>
            </div>
          </Link>

          {user && (
            <div className="flex items-center gap-1.5 sm:gap-3">
              {/* Ask Query / Contact Support Button (Students Only) */}
              {user.role !== 'admin' && (
                <button
                  onClick={() => setIsQueryModalOpen(true)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/30 text-xs sm:text-sm font-semibold text-blue-300 hover:text-white transition shadow-sm"
                  title="Have a question or request a paper? Send message to admin"
                >
                  <HelpCircle className="w-4 h-4 text-blue-400 shrink-0" />
                  <span className="hidden md:inline">Ask Query</span>
                </button>
              )}

              {/* Admin Queries Inbox Button */}
              {user.role === 'admin' && (
                <button
                  onClick={() => setIsAdminInboxOpen(true)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-slate-800 hover:bg-slate-700/80 border border-slate-700 text-xs sm:text-sm font-semibold text-slate-200 hover:text-white transition relative"
                  title="View Student Messages & Queries"
                >
                  <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                  <span className="hidden md:inline">Student Inbox</span>
                  {unreadCount > 0 && (
                    <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>
              )}

              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-slate-800/80 border border-slate-700 max-w-[120px] sm:max-w-none">
                <User className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-400 shrink-0" />
                <span className="text-xs sm:text-sm font-medium text-slate-200 truncate">{user.username || user.name}</span>
                {user.role === 'admin' && (
                  <span className="hidden sm:flex items-center gap-1 text-[10px] uppercase font-bold bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full border border-amber-500/30">
                    <ShieldCheck className="w-3 h-3" /> Admin
                  </span>
                )}
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 text-xs sm:text-sm font-medium text-slate-300 hover:text-red-400 bg-slate-800 hover:bg-slate-700/80 rounded-xl border border-slate-700 hover:border-red-500/30 transition shadow-sm"
                title="Logout"
              >
                <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className="hidden md:inline">Logout</span>
              </button>
            </div>
          )}
        </div>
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
    </>
  );
};

export default Navbar;

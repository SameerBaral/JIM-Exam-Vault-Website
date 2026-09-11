import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import API from '../services/api';
import { X, Mail, Phone, MessageSquare, Trash2, CheckCircle, Clock, RefreshCw } from 'lucide-react';

const AdminQueriesModal = ({ isOpen, onClose }) => {
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchQueries = async () => {
    setLoading(true);
    try {
      const res = await API.get('/contact');
      setQueries(res.data);
    } catch (err) {
      console.error('Error fetching contact queries', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchQueries();
    }
  }, [isOpen]);

  const handleMarkAsRead = async (id, currentStatus) => {
    try {
      const newStatus = currentStatus === 'unread' ? 'read' : 'unread';
      await API.put(`/contact/${id}`, { status: newStatus });
      toast.success(newStatus === 'read' ? 'Query marked as read' : 'Query marked as unread');
      window.dispatchEvent(new Event('queryUpdated'));
      fetchQueries();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleDeleteQuery = async (id) => {
    if (window.confirm('Are you sure you want to delete this student query?')) {
      try {
        await API.delete(`/contact/${id}`);
        toast.success('Query deleted successfully');
        window.dispatchEvent(new Event('queryUpdated'));
        fetchQueries();
      } catch (err) {
        toast.error('Failed to delete query');
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-1 sm:p-4 bg-slate-950/90 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-4xl h-[96vh] sm:h-[90vh] glass-panel rounded-2xl sm:rounded-3xl border border-slate-700 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-3.5 sm:p-6 border-b border-slate-700/60 flex items-center justify-between bg-slate-900/90 gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 sm:p-2.5 bg-blue-600/20 text-blue-400 rounded-xl border border-blue-500/30 shrink-0">
              <MessageSquare className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-base sm:text-lg text-white truncate">Student Queries Inbox</h3>
              <p className="text-[11px] sm:text-xs text-slate-300 truncate">Review student questions & mobile numbers</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchQueries}
              className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition"
              title="Refresh Messages"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : queries.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <MessageSquare className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="font-semibold">No student queries submitted yet.</p>
            </div>
          ) : (
            queries.map((q) => (
              <div
                key={q._id}
                className={`p-5 rounded-2xl border transition ${
                  q.status === 'unread'
                    ? 'bg-slate-900/90 border-blue-500/40 shadow-lg shadow-blue-500/5'
                    : 'bg-slate-900/50 border-slate-800 opacity-80'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3 pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-white text-base">{q.name}</span>
                    <span
                      className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                        q.status === 'unread'
                          ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      {q.status}
                    </span>
                  </div>

                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {new Date(q.createdAt).toLocaleString()}
                  </span>
                </div>

                <div className="flex flex-wrap gap-4 text-xs text-slate-300 mb-4">
                  <a
                    href={`mailto:${q.email}`}
                    className="flex items-center gap-1.5 hover:text-blue-400 transition"
                  >
                    <Mail className="w-3.5 h-3.5 text-blue-400" />
                    <span>{q.email}</span>
                  </a>
                  <a
                    href={`tel:${q.mobile}`}
                    className="flex items-center gap-1.5 hover:text-emerald-400 font-mono transition"
                  >
                    <Phone className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{q.mobile}</span>
                  </a>
                </div>

                <p className="text-sm text-slate-200 bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/80 leading-relaxed mb-4">
                  {q.message}
                </p>

                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => handleMarkAsRead(q._id, q.status)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700 transition"
                  >
                    <CheckCircle className="w-3.5 h-3.5 text-blue-400" />
                    <span>{q.status === 'unread' ? 'Mark as Read' : 'Mark Unread'}</span>
                  </button>
                  <button
                    onClick={() => handleDeleteQuery(q._id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 text-xs font-semibold rounded-xl border border-slate-700 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminQueriesModal;

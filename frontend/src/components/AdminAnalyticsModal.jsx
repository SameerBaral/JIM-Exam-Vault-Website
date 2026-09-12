import { useState, useEffect } from 'react';
import API from '../services/api';
import { BarChart3, X, Eye, Download, Users, Clock, FileText, AlertCircle, RefreshCw } from 'lucide-react';

const AdminAnalyticsModal = ({ isOpen, onClose }) => {
  const [data, setData] = useState({ totalViews: 0, totalDownloads: 0, recentLogs: [], userSummary: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('summary'); // 'summary' | 'logs'

  const fetchAnalytics = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await API.get('/papers/analytics');
      setData(res.data);
    } catch (err) {
      console.error('Error loading analytics:', err);
      setError(err.response?.data?.message || 'Failed to load activity analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchAnalytics();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-4xl glass-panel p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-700 shadow-2xl relative my-auto max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-600/20 text-purple-400 rounded-2xl border border-purple-500/30">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg sm:text-xl text-white">Paper Activity & User Analytics</h3>
              <p className="text-xs sm:text-sm text-slate-400">Track student paper previews, downloads & activity stats</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchAnalytics}
              title="Refresh Data"
              className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition"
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

        {/* Counter Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-2 gap-3 sm:gap-4 mb-5 shrink-0">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
            <div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/20">
              <Eye className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Paper Previews</p>
              <h4 className="text-xl sm:text-2xl font-black text-white mt-0.5">{data.totalViews}</h4>
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
              <Download className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Paper Downloads</p>
              <h4 className="text-xl sm:text-2xl font-black text-white mt-0.5">{data.totalDownloads}</h4>
            </div>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 mb-4 shrink-0 border-b border-slate-800 pb-3">
          <button
            onClick={() => setActiveTab('summary')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
              activeTab === 'summary'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                : 'bg-slate-800/80 text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Per-User Activity Breakdown ({data.userSummary?.length || 0})</span>
          </button>

          <button
            onClick={() => setActiveTab('logs')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
              activeTab === 'logs'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                : 'bg-slate-800/80 text-slate-400 hover:text-white'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Recent Activity Logs ({data.recentLogs?.length || 0})</span>
          </button>
        </div>

        {/* Content Section */}
        <div className="flex-1 overflow-y-auto pr-1">
          {loading ? (
            <div className="flex h-48 items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500"></div>
            </div>
          ) : error ? (
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-2 text-red-400 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : activeTab === 'summary' ? (
            /* User Summary Table */
            data.userSummary.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <FileText className="w-10 h-10 mx-auto text-slate-600 mb-2" />
                <p className="text-sm font-medium">No student activity recorded yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {data.userSummary.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-700 transition"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="p-2.5 bg-slate-800 rounded-xl text-purple-400 shrink-0 mt-0.5">
                        <Users className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-white text-sm whitespace-pre-wrap">
                            {item._id.userName || 'Guest Student'}
                          </span>
                          {item._id.userEmail && (
                            <span className="text-xs text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full font-mono">
                              {item._id.userEmail}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-indigo-400 font-semibold mt-1 whitespace-pre-wrap">
                          Paper: {item.paperDetails?.title || 'Unknown Paper'}
                        </p>
                        {item.paperDetails?.subject && (
                          <p className="text-[11px] text-slate-300">
                            {item.paperDetails.subject} • {item.paperDetails.semester}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full border flex items-center gap-1.5 ${
                          item._id.action === 'download'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            : 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                        }`}
                      >
                        {item._id.action === 'download' ? <Download className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        <span className="capitalize">{item._id.action}: {item.count} {item.count === 1 ? 'time' : 'times'}</span>
                      </span>

                      <span className="text-[11px] text-slate-300 font-mono">
                        {item.lastTimestampIST || new Date(item.lastInteraction).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            /* Recent Activity Logs Stream */
            data.recentLogs.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <Clock className="w-10 h-10 mx-auto text-slate-600 mb-2" />
                <p className="text-sm font-medium">No recent logs recorded yet.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {data.recentLogs.map((log) => (
                  <div
                    key={log._id}
                    className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`p-2 rounded-xl shrink-0 ${
                          log.action === 'download'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-blue-500/20 text-blue-400'
                        }`}
                      >
                        {log.action === 'download' ? <Download className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-slate-100 whitespace-pre-wrap">{log.userName}</span>
                          {log.userEmail && <span className="text-slate-400 font-mono">({log.userEmail})</span>}
                          <span
                            className={`px-2 py-0.5 rounded-md font-bold uppercase text-[10px] ${
                              log.action === 'download'
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : 'bg-blue-500/20 text-blue-400'
                            }`}
                          >
                            {log.action}ed
                          </span>
                        </div>
                        <p className="text-slate-300 truncate mt-0.5">
                          Paper: <span className="text-indigo-300 font-medium">{log.paper?.title || 'Exam Paper'}</span>
                        </p>
                      </div>
                    </div>

                    <span className="text-[11px] text-slate-400 font-mono shrink-0">
                      {log.timestampIST || new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminAnalyticsModal;

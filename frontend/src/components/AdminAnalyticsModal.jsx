import { useState, useEffect } from 'react';
import API from '../services/api';
import {
  BarChart3,
  X,
  Eye,
  Download,
  Users,
  Clock,
  FileText,
  AlertCircle,
  RefreshCw,
  Search,
  Bookmark,
  UserCheck,
  ChevronRight,
  ShieldCheck,
  User,
  Calendar,
  LogOut,
} from 'lucide-react';

const AdminAnalyticsModal = ({ isOpen, onClose }) => {
  const [data, setData] = useState({ totalViews: 0, totalDownloads: 0, recentLogs: [], userSummary: [] });
  const [usersActivity, setUsersActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'paperSummary' | 'logs'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);

  const fetchAnalyticsData = async () => {
    setLoading(true);
    setError('');
    try {
      const [analyticsRes, usersRes] = await Promise.all([
        API.get('/papers/analytics'),
        API.get('/auth/users-activity'),
      ]);
      setData(analyticsRes.data);
      setUsersActivity(usersRes.data);
    } catch (err) {
      console.error('Error loading analytics:', err);
      setError(err.response?.data?.message || 'Failed to load activity analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchAnalyticsData();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredUsers = usersActivity.filter(
    (u) =>
      u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.username?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-5xl glass-panel p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-700 shadow-2xl relative my-auto max-h-[94vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-600/20 text-purple-400 rounded-2xl border border-purple-500/30">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg sm:text-xl text-white">Registered Users & Paper Activity Matrix</h3>
              <p className="text-xs sm:text-sm text-slate-400">Complete student login history, paper previews & download stats</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchAnalyticsData}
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

        {/* Counter Stats Header Cards */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4 mb-4 shrink-0">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 sm:p-4 flex items-center gap-3">
            <div className="p-2.5 sm:p-3 bg-purple-500/10 text-purple-400 rounded-xl border border-purple-500/20 shrink-0">
              <UserCheck className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs text-slate-400 font-semibold uppercase tracking-wider truncate">Registered Students</p>
              <h4 className="text-lg sm:text-2xl font-black text-white mt-0.5">{usersActivity.length}</h4>
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 sm:p-4 flex items-center gap-3">
            <div className="p-2.5 sm:p-3 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/20 shrink-0">
              <Eye className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs text-slate-400 font-semibold uppercase tracking-wider truncate">Total Paper Previews</p>
              <h4 className="text-lg sm:text-2xl font-black text-white mt-0.5">{data.totalViews}</h4>
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 sm:p-4 flex items-center gap-3">
            <div className="p-2.5 sm:p-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20 shrink-0">
              <Download className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs text-slate-400 font-semibold uppercase tracking-wider truncate">Total Paper Downloads</p>
              <h4 className="text-lg sm:text-2xl font-black text-white mt-0.5">{data.totalDownloads}</h4>
            </div>
          </div>
        </div>

        {/* Tab Switcher & Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 shrink-0 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 overflow-x-auto">
            <button
              onClick={() => setActiveTab('users')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
                activeTab === 'users'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                  : 'bg-slate-800/80 text-slate-400 hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Registered Students ({usersActivity.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('paperSummary')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
                activeTab === 'paperSummary'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                  : 'bg-slate-800/80 text-slate-400 hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Paper Summary ({data.userSummary?.length || 0})</span>
            </button>

            <button
              onClick={() => setActiveTab('logs')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
                activeTab === 'logs'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                  : 'bg-slate-800/80 text-slate-400 hover:text-white'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Live Logs ({data.recentLogs?.length || 0})</span>
            </button>
          </div>

          {activeTab === 'users' && (
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search student name, email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700/80 focus:border-purple-500 rounded-xl py-1.5 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 outline-none"
              />
            </div>
          )}
        </div>

        {/* Content Body */}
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
          ) : activeTab === 'users' ? (
            /* Tab 1: Registered Students Table & Matrix */
            filteredUsers.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <Users className="w-10 h-10 mx-auto text-slate-600 mb-2" />
                <p className="text-sm font-medium">No student accounts found matching your search.</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-900 text-slate-400 uppercase font-semibold border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Student Name & Username</th>
                      <th className="py-3 px-4">Email Address</th>
                      <th className="py-3 px-4 text-center">Previews</th>
                      <th className="py-3 px-4 text-center">Downloads</th>
                      <th className="py-3 px-4 text-center">Bookmarks</th>
                      <th className="py-3 px-4">Last Sign-In</th>
                      <th className="py-3 px-4 text-right">Student Activity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {filteredUsers.map((u) => (
                      <tr key={u._id} className="hover:bg-slate-800/40 transition">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="p-2 bg-purple-500/10 text-purple-400 rounded-xl border border-purple-500/20 shrink-0">
                              <User className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="font-bold text-white text-sm whitespace-pre-wrap">{u.name}</div>
                              <div className="text-[11px] text-slate-400 font-mono">@{u.username}</div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4 font-mono text-slate-300">
                          <div className="flex items-center gap-1.5">
                            <span>{u.email}</span>
                            {u.role === 'admin' && (
                              <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase">
                                Admin
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-3 px-4 text-center">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-500/10 text-blue-400 rounded-full font-bold">
                            <Eye className="w-3 h-3" />
                            {u.totalViews}
                          </span>
                        </td>

                        <td className="py-3 px-4 text-center">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-500/10 text-emerald-400 rounded-full font-bold">
                            <Download className="w-3 h-3" />
                            {u.totalDownloads}
                          </span>
                        </td>

                        <td className="py-3 px-4 text-center">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-500/10 text-amber-300 rounded-full font-bold">
                            <Bookmark className="w-3 h-3" />
                            {u.savedPapersCount}
                          </span>
                        </td>

                        <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">
                          {u.lastLoginIST || 'N/A'}
                        </td>

                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => setSelectedStudent(u)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white rounded-xl border border-purple-500/30 text-xs font-semibold transition"
                          >
                            <span>Activity Details</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : activeTab === 'paperSummary' ? (
            /* Tab 2: Paper Wise Summary Table */
            !data.paperSummary || data.paperSummary.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <FileText className="w-10 h-10 mx-auto text-slate-600 mb-2" />
                <p className="text-sm font-medium">No paper summary available.</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-900 text-slate-400 uppercase font-semibold border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Paper Title</th>
                      <th className="py-3 px-4">Subject & Semester</th>
                      <th className="py-3 px-4 text-center">Total Previews</th>
                      <th className="py-3 px-4 text-center">Total Downloads</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {data.paperSummary.map((paper) => (
                      <tr key={paper._id} className="hover:bg-slate-800/40 transition">
                        <td className="py-3 px-4 font-bold text-white whitespace-pre-wrap">
                          {paper.title}
                        </td>
                        <td className="py-3 px-4 text-slate-300">
                          {paper.subject} • <span className="text-blue-400 font-semibold">{paper.semester}</span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-500/10 text-blue-400 rounded-full font-bold">
                            <Eye className="w-3.5 h-3.5" />
                            {paper.viewsCount || 0}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-full font-bold">
                            <Download className="w-3.5 h-3.5" />
                            {paper.downloadsCount || 0}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : (
            /* Tab 3: Real-Time Live Logs Stream */
            data.recentLogs.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <Clock className="w-10 h-10 mx-auto text-slate-600 mb-2" />
                <p className="text-sm font-medium">No live activity logs recorded yet.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {data.recentLogs.map((log) => {
                  let badgeClass = 'bg-blue-500/20 text-blue-400 border-blue-500/30';
                  let actionLabel = 'VIEWED';
                  let ActionIcon = Eye;

                  if (log.action === 'download') {
                    badgeClass = 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
                    actionLabel = 'DOWNLOADED';
                    ActionIcon = Download;
                  } else if (log.action === 'bookmark_add') {
                    badgeClass = 'bg-amber-500/20 text-amber-300 border-amber-500/30';
                    actionLabel = 'SAVED BOOKMARK';
                    ActionIcon = Bookmark;
                  } else if (log.action === 'bookmark_remove') {
                    badgeClass = 'bg-rose-500/20 text-rose-400 border-rose-500/30';
                    actionLabel = 'REMOVED BOOKMARK';
                    ActionIcon = Bookmark;
                  } else if (log.action === 'login') {
                    badgeClass = 'bg-purple-500/20 text-purple-300 border-purple-500/30';
                    actionLabel = 'LOGGED IN';
                    ActionIcon = UserCheck;
                  } else if (log.action === 'logout') {
                    badgeClass = 'bg-slate-700/60 text-slate-300 border-slate-600/50';
                    actionLabel = 'LOGGED OUT';
                    ActionIcon = LogOut;
                  }

                  return (
                    <div
                      key={log._id}
                      className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-3 text-xs hover:border-slate-700 transition"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className={`p-2 rounded-xl shrink-0 border ${badgeClass}`}>
                          <ActionIcon className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-slate-100 whitespace-pre-wrap">{log.userName}</span>
                            {log.userEmail && <span className="text-slate-400 font-mono text-[11px]">({log.userEmail})</span>}
                            <span className={`px-2 py-0.5 rounded-md font-extrabold uppercase text-[9px] border ${badgeClass}`}>
                              {actionLabel}
                            </span>
                          </div>
                          {log.paper?.title && (
                            <p className="text-slate-300 truncate mt-0.5">
                              Paper: <span className="text-indigo-300 font-semibold">{log.paper.title}</span>
                              {log.paper.subject && <span className="text-slate-400 text-[11px]"> ({log.paper.subject})</span>}
                            </p>
                          )}
                        </div>
                      </div>

                      <span className="text-[11px] text-slate-400 font-mono shrink-0">
                        {log.timestampIST || new Date(log.createdAt).toLocaleString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            )
          )}
        </div>
      </div>

      {/* Student Activity Kundali Sub-Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/95 backdrop-blur-xl animate-fade-in">
          <div className="w-full max-w-3xl glass-panel p-5 sm:p-6 rounded-3xl border border-slate-700 shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-purple-600/20 text-purple-400 rounded-2xl border border-purple-500/30">
                  <UserCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg sm:text-xl text-white flex items-center gap-2">
                    <span>{selectedStudent.name}'s Complete Activity Report</span>
                    {selectedStudent.role === 'admin' && (
                      <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">
                        Admin
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">{selectedStudent.email} • @{selectedStudent.username}</p>
                </div>
              </div>

              <button
                onClick={() => setSelectedStudent(null)}
                className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Info & Activity Quick Counter */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5 shrink-0">
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 text-center">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Previews</p>
                <h4 className="text-xl font-black text-blue-400 mt-1">{selectedStudent.totalViews}</h4>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 text-center">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Downloads</p>
                <h4 className="text-xl font-black text-emerald-400 mt-1">{selectedStudent.totalDownloads}</h4>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 text-center">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Bookmarks</p>
                <h4 className="text-xl font-black text-amber-400 mt-1">{selectedStudent.savedPapersCount}</h4>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 text-center">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Joined Date</p>
                <h4 className="text-xs font-semibold text-slate-300 mt-1.5 font-mono">{selectedStudent.createdAtIST}</h4>
              </div>
            </div>

            {/* Detailed Lists */}
            <div className="flex-1 overflow-y-auto space-y-6 pr-1">
              {/* 1. Papers Viewed Breakdown */}
              <div>
                <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  <span>Papers Viewed ({selectedStudent.viewedPapers?.length || 0})</span>
                </h4>

                {selectedStudent.viewedPapers?.length === 0 ? (
                  <p className="text-xs text-slate-500 italic p-3 bg-slate-900/50 rounded-xl border border-slate-800">
                    No papers viewed by this student yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {selectedStudent.viewedPapers.map((item, idx) => (
                      <div key={idx} className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-semibold text-slate-100 whitespace-pre-wrap">
                            {item.paper?.title || 'Exam Paper'}
                          </div>
                          {item.paper?.subject && (
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              {item.paper.subject} • {item.paper.semester}
                            </div>
                          )}
                        </div>
                        <div className="text-right shrink-0">
                          <span className="bg-blue-500/20 text-blue-400 font-bold px-2 py-0.5 rounded-md border border-blue-500/30">
                            Viewed {item.count} {item.count === 1 ? 'Time' : 'Times'}
                          </span>
                          <div className="text-[10px] text-slate-400 mt-1 font-mono">{item.lastTimestampIST}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 2. Papers Downloaded Breakdown */}
              <div>
                <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  <span>Papers Downloaded ({selectedStudent.downloadedPapers?.length || 0})</span>
                </h4>

                {selectedStudent.downloadedPapers?.length === 0 ? (
                  <p className="text-xs text-slate-500 italic p-3 bg-slate-900/50 rounded-xl border border-slate-800">
                    No papers downloaded by this student yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {selectedStudent.downloadedPapers.map((item, idx) => (
                      <div key={idx} className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-semibold text-slate-100 whitespace-pre-wrap">
                            {item.paper?.title || 'Exam Paper'}
                          </div>
                          {item.paper?.subject && (
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              {item.paper.subject} • {item.paper.semester}
                            </div>
                          )}
                        </div>
                        <div className="text-right shrink-0">
                          <span className="bg-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded-md border border-emerald-500/30">
                            Downloaded {item.count} {item.count === 1 ? 'Time' : 'Times'}
                          </span>
                          <div className="text-[10px] text-slate-400 mt-1 font-mono">{item.lastTimestampIST}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. Saved / Bookmarked Papers */}
              {selectedStudent.savedPapers?.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <Bookmark className="w-4 h-4" />
                    <span>Bookmarked Papers ({selectedStudent.savedPapers.length})</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedStudent.savedPapers.map((sp) => (
                      <div key={sp._id} className="p-2.5 bg-slate-900/80 rounded-xl border border-slate-800 text-xs">
                        <div className="font-medium text-slate-200 truncate">{sp.title}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{sp.subject} • {sp.semester}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="pt-4 mt-4 border-t border-slate-800 flex justify-end shrink-0">
              <button
                onClick={() => setSelectedStudent(null)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs sm:text-sm rounded-xl border border-slate-700 transition"
              >
                Close Activity Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAnalyticsModal;

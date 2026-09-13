import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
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
  User,
  LogOut,
  FileSpreadsheet,
  Trash2,
  RotateCcw,
} from 'lucide-react';

const AdminAnalyticsModal = ({ isOpen, onClose }) => {
  const [data, setData] = useState({ totalViews: 0, totalDownloads: 0, recentLogs: [], userSummary: [] });
  const [usersActivity, setUsersActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'paperSummary' | 'logs'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [exportingLogs, setExportingLogs] = useState(false);
  const [clearedLogsTime, setClearedLogsTime] = useState(() => {
    return localStorage.getItem('adminClearedLogsTimestamp') || null;
  });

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

  const handleDownloadLogSheet = async () => {
    setExportingLogs(true);
    try {
      const response = await API.get('/papers/analytics/export-logs', {
        responseType: 'blob',
      });
      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      const fileName = `JIM_Exam_Vault_All_Activity_Logs_${new Date().toISOString().slice(0, 10)}.csv`;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
      toast.success('Full activity log sheet downloaded successfully!');
    } catch (err) {
      console.error('Error exporting log sheet:', err);
      toast.error('Failed to download log sheet');
    } finally {
      setExportingLogs(false);
    }
  };

  const handleClearFeed = () => {
    const now = new Date().toISOString();
    localStorage.setItem('adminClearedLogsTimestamp', now);
    setClearedLogsTime(now);
    toast.success('Live feed logs cleared from display.');
  };

  const handleRestoreFeed = () => {
    localStorage.removeItem('adminClearedLogsTimestamp');
    setClearedLogsTime(null);
    toast.success('All live feed logs restored to display.');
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

  const displayLogs = (data.recentLogs || []).filter((log) => {
    if (!clearedLogsTime) return true;
    return new Date(log.createdAt) > new Date(clearedLogsTime);
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto">
      <div className="w-full h-full sm:h-auto sm:max-h-[92vh] max-w-5xl glass-panel p-3.5 sm:p-6 rounded-none sm:rounded-3xl border-0 sm:border border-slate-700 shadow-2xl relative flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 mb-3 sm:pb-4 sm:mb-4 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0 pr-2">
            <div className="p-2 sm:p-3 bg-purple-600/20 text-purple-400 rounded-xl sm:rounded-2xl border border-purple-500/30 shrink-0">
              <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-base sm:text-xl text-white truncate">Activity Analytics Matrix</h3>
              <p className="text-[11px] sm:text-sm text-slate-400 truncate">Student logins, previews & download stats</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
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

        {/* Top Counter Stats Header Cards - Responsive Full Width Layout */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4 mb-3 sm:mb-4 shrink-0">
          {/* Card 1: Registered Students */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl sm:rounded-2xl p-2.5 sm:p-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-2 sm:p-2.5 bg-purple-500/10 text-purple-400 rounded-lg sm:rounded-xl border border-purple-500/20 shrink-0">
                <UserCheck className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <p className="text-xs sm:text-xs text-slate-300 font-semibold uppercase tracking-wider truncate">Registered Students</p>
            </div>
            <h4 className="text-base sm:text-2xl font-black text-white ml-2">{usersActivity.length}</h4>
          </div>

          {/* Card 2: Total Paper Previews */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl sm:rounded-2xl p-2.5 sm:p-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-2 sm:p-2.5 bg-blue-500/10 text-blue-400 rounded-lg sm:rounded-xl border border-blue-500/20 shrink-0">
                <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <p className="text-xs sm:text-xs text-slate-300 font-semibold uppercase tracking-wider truncate">Total Previews</p>
            </div>
            <h4 className="text-base sm:text-2xl font-black text-white ml-2">{data.totalViews}</h4>
          </div>

          {/* Card 3: Total Paper Downloads */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl sm:rounded-2xl p-2.5 sm:p-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-2 sm:p-2.5 bg-emerald-500/10 text-emerald-400 rounded-lg sm:rounded-xl border border-emerald-500/20 shrink-0">
                <Download className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <p className="text-xs sm:text-xs text-slate-300 font-semibold uppercase tracking-wider truncate">Total Downloads</p>
            </div>
            <h4 className="text-base sm:text-2xl font-black text-white ml-2">{data.totalDownloads}</h4>
          </div>
        </div>

        {/* Tab Switcher & Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3 sm:mb-4 shrink-0 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none w-full sm:w-auto">
            <button
              onClick={() => setActiveTab('users')}
              className={`flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
                activeTab === 'users'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                  : 'bg-slate-800/80 text-slate-400 hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Students ({usersActivity.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('paperSummary')}
              className={`flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
                activeTab === 'paperSummary'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                  : 'bg-slate-800/80 text-slate-400 hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Paper Summary{data.paperSummary?.length ? ` (${data.paperSummary.length})` : ''}</span>
            </button>

            <button
              onClick={() => setActiveTab('logs')}
              className={`flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
                activeTab === 'logs'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                  : 'bg-slate-800/80 text-slate-400 hover:text-white'
              }`}
            >
              <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Live Logs ({displayLogs.length})</span>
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
        <div className="flex-1 overflow-y-auto pr-0.5 space-y-3">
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
            /* Tab 1: Registered Students */
            filteredUsers.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <Users className="w-10 h-10 mx-auto text-slate-600 mb-2" />
                <p className="text-sm font-medium">No student accounts found matching your search.</p>
              </div>
            ) : (
              <div>
                {/* Desktop & Widescreen Table View (md and up) */}
                <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60">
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

                {/* Mobile & Tablet Ultra-Clean Responsive Cards View (below md) */}
                <div className="block md:hidden space-y-3">
                  {filteredUsers.map((u) => (
                    <div
                      key={u._id}
                      className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2.5 shadow-md"
                    >
                      {/* Row 1: Name, Username, Admin Badge */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="p-2 bg-purple-500/10 text-purple-400 rounded-xl border border-purple-500/20 shrink-0">
                            <User className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-white text-sm truncate flex items-center gap-1.5">
                              <span className="truncate">{u.name}</span>
                              {u.role === 'admin' && (
                                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 px-1.5 py-0.2 rounded text-[9px] font-bold uppercase shrink-0">
                                  Admin
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-400 font-mono truncate">@{u.username}</div>
                          </div>
                        </div>
                      </div>

                      {/* Row 2: Email Box */}
                      <div className="text-xs text-slate-300 font-mono bg-slate-950/60 px-2.5 py-1 rounded-lg border border-slate-800/80 truncate">
                        {u.email}
                      </div>

                      {/* Row 3: 3 Stat Boxes */}
                      <div className="grid grid-cols-3 gap-1.5 text-center">
                        <div className="bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg p-1.5 font-bold">
                          <div className="text-[10px] text-slate-400 font-semibold">Previews</div>
                          <div className="text-xs sm:text-sm text-blue-400">{u.totalViews}</div>
                        </div>
                        <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg p-1.5 font-bold">
                          <div className="text-[10px] text-slate-400 font-semibold">Downloads</div>
                          <div className="text-xs sm:text-sm text-emerald-400">{u.totalDownloads}</div>
                        </div>
                        <div className="bg-amber-500/10 text-amber-300 border border-amber-500/20 rounded-lg p-1.5 font-bold">
                          <div className="text-[10px] text-slate-400 font-semibold">Bookmarks</div>
                          <div className="text-xs sm:text-sm text-amber-300">{u.savedPapersCount}</div>
                        </div>
                      </div>

                      {/* Row 4: Sign-In & Activity Button */}
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                        <div className="text-[10px] text-slate-400 font-mono truncate min-w-0 flex-1">
                          Sign-in: <span className="text-slate-300">{u.lastLoginIST || 'N/A'}</span>
                        </div>
                        <button
                          onClick={() => setSelectedStudent(u)}
                          className="px-3 py-1.5 bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white rounded-xl border border-purple-500/30 text-xs font-semibold flex items-center gap-1 transition shrink-0"
                        >
                          <span>Activity Details</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          ) : activeTab === 'paperSummary' ? (
            /* Tab 2: Paper Wise Summary */
            !data.paperSummary || data.paperSummary.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <FileText className="w-10 h-10 mx-auto text-slate-600 mb-2" />
                <p className="text-sm font-medium">No paper summary available.</p>
              </div>
            ) : (
              <div>
                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60">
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

                {/* Mobile Cards View */}
                <div className="block md:hidden space-y-2.5">
                  {data.paperSummary.map((paper) => (
                    <div key={paper._id} className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                      <div className="font-bold text-white text-sm break-words">{paper.title}</div>
                      <div className="text-xs text-slate-300">
                        {paper.subject} • <span className="text-blue-400 font-semibold">{paper.semester}</span>
                      </div>
                      <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
                        <span className="px-2.5 py-1 bg-blue-500/10 text-blue-400 rounded-lg text-xs font-bold flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5" /> {paper.viewsCount || 0} Previews
                        </span>
                        <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 rounded-lg text-xs font-bold flex items-center gap-1">
                          <Download className="w-3.5 h-3.5" /> {paper.downloadsCount || 0} Downloads
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          ) : (
            /* Tab 3: Real-Time Live Logs Stream */
            <div className="space-y-3">
              {/* Action Bar for Live Logs: Download Sheet & Clear Feed */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 bg-slate-900/90 border border-slate-800 rounded-2xl shadow-sm">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-purple-400 shrink-0" />
                  <span className="text-xs sm:text-sm font-bold text-white">Live Activity Stream</span>
                  <span className="text-[11px] text-slate-400 font-mono">({displayLogs.length} shown)</span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {/* Download Complete Master Log Sheet (CSV) */}
                  <button
                    type="button"
                    onClick={handleDownloadLogSheet}
                    disabled={exportingLogs}
                    className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white rounded-xl border border-emerald-500/30 text-xs font-semibold transition disabled:opacity-50"
                    title="Export complete master activity log sheet (CSV) from site inception to present moment"
                  >
                    {exportingLogs ? (
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                      <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                    )}
                    <span>{exportingLogs ? 'Exporting...' : 'Download Log Sheet'}</span>
                  </button>

                  {/* Clear Live Logs from UI view */}
                  <button
                    type="button"
                    onClick={handleClearFeed}
                    className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white rounded-xl border border-rose-500/30 text-xs font-semibold transition"
                    title="Clear live feed logs from display view (Master database archive remains untouched)"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                    <span>Clear Live Logs</span>
                  </button>
                </div>
              </div>

              {displayLogs.length === 0 ? (
                <div className="text-center py-10 bg-slate-900/40 rounded-2xl border border-slate-800/80 p-6 space-y-3">
                  <Clock className="w-10 h-10 mx-auto text-slate-600" />
                  <p className="text-sm font-semibold text-slate-200">Live feed logs cleared from view.</p>
                  <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                    New real-time student activities will stream in here automatically. All historical logs from site inception are permanently saved in the master database and can be exported anytime via <strong className="text-emerald-400 font-semibold">Download Log Sheet</strong>.
                  </p>
                  {clearedLogsTime && (
                    <button
                      type="button"
                      onClick={handleRestoreFeed}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition shadow-sm mt-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-blue-400" />
                      <span>Restore Hidden Feed Logs</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {displayLogs.map((log) => {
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
                        className="p-3 sm:p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:border-slate-700 transition shadow-sm"
                      >
                        <div className="flex items-start gap-2.5 min-w-0 flex-1">
                          <span className={`p-2 rounded-xl shrink-0 border mt-0.5 ${badgeClass}`}>
                            <ActionIcon className="w-4 h-4" />
                          </span>
                          <div className="min-w-0 flex-1 space-y-1">
                            {/* Row 1: User Name & Action Badge */}
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-slate-100">{log.userName}</span>
                              <span className={`px-2 py-0.5 rounded-md font-extrabold uppercase text-[9px] border ${badgeClass}`}>
                                {actionLabel}
                              </span>
                            </div>

                            {/* Row 2: User Email (if present) */}
                            {log.userEmail && (
                              <div className="text-[11px] text-slate-400 font-mono break-all">
                                {log.userEmail}
                              </div>
                            )}

                            {/* Row 3: Paper Name (if present) */}
                            {log.paper?.title && (
                              <div className="text-[11px] text-slate-300 break-words leading-snug">
                                Paper: <span className="text-indigo-300 font-semibold">{log.paper.title}</span>
                                {log.paper.subject && <span className="text-slate-400"> ({log.paper.subject})</span>}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Timestamp Row (bottom on mobile, right on desktop) */}
                        <div className="text-[10px] sm:text-[11px] text-slate-400 font-mono shrink-0 pt-1 sm:pt-0 border-t border-slate-800/80 sm:border-0 text-right sm:text-left self-end sm:self-auto">
                          {log.timestampIST || new Date(log.createdAt).toLocaleString()}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Student Activity Sub-Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-6 bg-slate-950/95 backdrop-blur-xl animate-fade-in">
          <div className="w-full h-full sm:h-auto sm:max-h-[92vh] max-w-3xl glass-panel p-3.5 sm:p-6 rounded-none sm:rounded-3xl border-0 sm:border border-slate-700 shadow-2xl flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 mb-3 sm:pb-4 sm:mb-4 border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0 pr-2">
                <div className="p-2 sm:p-3 bg-purple-600/20 text-purple-400 rounded-xl sm:rounded-2xl border border-purple-500/30 shrink-0">
                  <UserCheck className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-base sm:text-xl text-white truncate flex items-center gap-1.5">
                    <span className="truncate">{selectedStudent.name}'s Activity Report</span>
                    {selectedStudent.role === 'admin' && (
                      <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase shrink-0">
                        Admin
                      </span>
                    )}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-slate-400 font-mono mt-0.5 truncate">{selectedStudent.email} • @{selectedStudent.username}</p>
                </div>
              </div>

              <button
                onClick={() => setSelectedStudent(null)}
                className="p-1.5 sm:p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Info & Activity Quick Counter */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4 shrink-0">
              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2 sm:p-3 text-center">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Previews</p>
                <h4 className="text-base sm:text-xl font-black text-blue-400 mt-0.5">{selectedStudent.totalViews}</h4>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2 sm:p-3 text-center">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Downloads</p>
                <h4 className="text-base sm:text-xl font-black text-emerald-400 mt-0.5">{selectedStudent.totalDownloads}</h4>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2 sm:p-3 text-center">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Bookmarks</p>
                <h4 className="text-base sm:text-xl font-black text-amber-400 mt-0.5">{selectedStudent.savedPapersCount}</h4>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2 sm:p-3 text-center">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Joined Date</p>
                <h4 className="text-[10px] sm:text-xs font-semibold text-slate-300 mt-1 font-mono truncate">{selectedStudent.createdAtIST}</h4>
              </div>
            </div>

            {/* Detailed Lists */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-0.5">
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
                      <div key={idx} className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs">
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-100 break-words">
                            {item.paper?.title || 'Exam Paper'}
                          </div>
                          {item.paper?.subject && (
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              {item.paper.subject} • {item.paper.semester}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2 shrink-0 border-t sm:border-0 border-slate-800/60 pt-1 sm:pt-0">
                          <span className="bg-blue-500/20 text-blue-400 font-bold px-2 py-0.5 rounded-md border border-blue-500/30 text-[10px] sm:text-xs">
                            Viewed {item.count} {item.count === 1 ? 'Time' : 'Times'}
                          </span>
                          <div className="text-[10px] text-slate-400 font-mono">{item.lastTimestampIST}</div>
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
                      <div key={idx} className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs">
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-100 break-words">
                            {item.paper?.title || 'Exam Paper'}
                          </div>
                          {item.paper?.subject && (
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              {item.paper.subject} • {item.paper.semester}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2 shrink-0 border-t sm:border-0 border-slate-800/60 pt-1 sm:pt-0">
                          <span className="bg-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded-md border border-emerald-500/30 text-[10px] sm:text-xs">
                            Downloaded {item.count} {item.count === 1 ? 'Time' : 'Times'}
                          </span>
                          <div className="text-[10px] text-slate-400 font-mono">{item.lastTimestampIST}</div>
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
            <div className="pt-3 mt-3 border-t border-slate-800 flex justify-end shrink-0">
              <button
                onClick={() => setSelectedStudent(null)}
                className="w-full sm:w-auto px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs sm:text-sm rounded-xl border border-slate-700 transition text-center"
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

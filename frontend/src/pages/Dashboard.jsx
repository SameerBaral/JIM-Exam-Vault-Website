import { useState, useEffect, useContext } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AuthContext } from '../context/AuthContext';
import API from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import CreateFolderModal from '../components/CreateFolderModal';

import UploadPaperModal from '../components/UploadPaperModal';
import PdfPreviewModal from '../components/PdfPreviewModal';
import EditModal from '../components/EditModal';
import {
  Folder,
  FolderPlus,
  FileText,
  Upload,
  ChevronRight,
  Home,
  Eye,
  Download,
  Trash2,
  Edit,
  Search,
  BookOpen,
  X,
  MapPin,
  Bookmark,
  BookmarkCheck,
} from 'lucide-react';

const Dashboard = () => {
  const { user, toggleBookmark, setSavedPapers } = useContext(AuthContext);
  const [searchParams, setSearchParams] = useSearchParams();
  const folderIdParam = searchParams.get('folder') || '';

  const [categories, setCategories] = useState([]);
  const [papers, setPapers] = useState([]);
  const [breadcrumbs, setBreadcrumbs] = useState([]);
  const [currentCategory, setCurrentCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [downloadingId, setDownloadingId] = useState(null);
  const [viewMode, setViewMode] = useState('all'); // 'all' or 'saved'

  // Modals
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [isPaperModalOpen, setIsPaperModalOpen] = useState(false);
  const [previewPaper, setPreviewPaper] = useState(null);

  // Edit Modal State
  const [editTarget, setEditTarget] = useState(null);
  const [editType, setEditType] = useState('folder'); // 'folder' or 'paper'
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const fetchData = async (parentCategoryObj = null, searchQuery = '', mode = viewMode) => {
    setLoading(true);
    try {
      if (mode === 'saved') {
        setCategories([]);
        const res = await API.get('/auth/bookmarks');
        let bookmarked = res.data || [];

        // Sync valid paper IDs back to AuthContext so count is 100% accurate
        if (user && Array.isArray(bookmarked)) {
          const validIds = bookmarked.map((p) => (p._id || p).toString());
          const currentSaved = (user.savedPapers || []).map((id) => (id._id || id).toString());
          if (
            validIds.length !== currentSaved.length ||
            !validIds.every((id) => currentSaved.includes(id))
          ) {
            setSavedPapers(validIds);
          }
        }

        if (searchQuery.trim() !== '') {
          const q = searchQuery.toLowerCase();
          bookmarked = bookmarked.filter(
            (p) =>
              p.title?.toLowerCase().includes(q) ||
              p.subject?.toLowerCase().includes(q) ||
              p.semester?.toLowerCase().includes(q)
          );
        }
        setPapers(bookmarked);
      } else if (searchQuery.trim() !== '') {
        // Global Search Mode across all folders and papers
        const [catRes, paperRes] = await Promise.all([
          API.get(`/categories?search=${encodeURIComponent(searchQuery)}`),
          API.get(`/papers?search=${encodeURIComponent(searchQuery)}`),
        ]);
        setCategories(catRes.data);
        setPapers(paperRes.data);
      } else {
        // Normal Folder Navigation Mode
        const parentId = parentCategoryObj ? parentCategoryObj._id : '';

        const catRes = await API.get(`/categories?parentId=${parentId}`);
        setCategories(catRes.data);

        if (parentCategoryObj) {
          const paperRes = await API.get(`/papers?categoryId=${parentCategoryObj._id}`);
          setPapers(paperRes.data);
        } else {
          setPapers([]);
        }
      }
    } catch (err) {
      console.error('Error fetching data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleBookmark = async (paperId, e) => {
    e.stopPropagation();
    if (!user) {
      toast.error('Please sign in to save papers to your bookmarks!');
      return;
    }
    const currentlySaved = isPaperSaved(paperId);
    try {
      await toggleBookmark(paperId);
      if (currentlySaved) {
        toast.success('Removed from bookmarks');
      } else {
        toast.success('Saved to bookmarks!');
      }
      if (viewMode === 'saved') {
        fetchData(currentCategory, search, 'saved');
      }
    } catch (err) {
      console.error('Error toggling bookmark', err);
      toast.error('Failed to update bookmarks');
    }
  };

  // Sync URL search param 'folder' with Dashboard category state on mount or URL change
  useEffect(() => {
    let isMounted = true;

    const syncFolderWithUrl = async () => {
      if (!folderIdParam) {
        if (isMounted) {
          setCurrentCategory(null);
          setBreadcrumbs([]);
        }
        return;
      }

      if (!currentCategory || currentCategory._id !== folderIdParam) {
        try {
          const res = await API.get(`/categories/${folderIdParam}/ancestors`);
          if (isMounted && res.data && res.data.length > 0) {
            setBreadcrumbs(res.data);
            setCurrentCategory(res.data[res.data.length - 1]);
          }
        } catch (err) {
          console.error('Failed to sync folder from URL', err);
          if (isMounted) {
            setCurrentCategory(null);
            setBreadcrumbs([]);
            setSearchParams({}, { replace: true });
          }
        }
      }
    };

    syncFolderWithUrl();

    return () => {
      isMounted = false;
    };
  }, [folderIdParam]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchData(currentCategory, search, viewMode);
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [currentCategory, search, viewMode]);

  const handleFolderClick = (category) => {
    setSearch('');
    setSearchParams({ folder: category._id });
  };

  const handleBreadcrumbClick = (index) => {
    setSearch('');
    if (index === -1) {
      setSearchParams({});
    } else {
      const targetCat = breadcrumbs[index];
      setSearchParams({ folder: targetCat._id });
    }
  };

  // Jump directly to folder from Search result badge
  const handleJumpToCategory = (categoryId) => {
    setSearch('');
    setSearchParams({ folder: categoryId });
  };

  const handleOpenEditFolder = (category, e) => {
    e.stopPropagation();
    setEditTarget(category);
    setEditType('folder');
    setIsEditModalOpen(true);
  };

  const handleOpenEditPaper = (paper) => {
    setEditTarget(paper);
    setEditType('paper');
    setIsEditModalOpen(true);
  };

  const handleDeleteCategory = async (id, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this folder?')) {
      try {
        await API.delete(`/categories/${id}`);
        toast.success('Folder deleted successfully!');
        fetchData(currentCategory, search);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to delete folder');
      }
    }
  };

  const handleDeletePaper = async (id) => {
    if (window.confirm('Are you sure you want to delete this paper?')) {
      try {
        await API.delete(`/papers/${id}`);
        toast.success('Paper deleted successfully!');
        fetchData(currentCategory, search);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to delete paper');
      }
    }
  };

  const handleDownloadPaper = async (paper) => {
    if (downloadingId === paper._id) return;
    setDownloadingId(paper._id);
    try {
      const response = await API.get(`/papers/download/${paper._id}`, {
        responseType: 'blob',
      });
      const blob = new Blob([response.data], {
        type: response.headers['content-type'] || 'application/octet-stream',
      });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      const ext = paper.fileUrl.substring(paper.fileUrl.lastIndexOf('.'));
      link.setAttribute('download', `${paper.title}${ext}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.error('Download error:', err);
      window.open(paper.fileUrl, '_blank');
    } finally {
      setDownloadingId(null);
    }
  };

  // Build folder path string for display
  const getFolderPath = (catObj) => {
    if (!catObj) return 'Home';
    const parts = [];
    let curr = catObj;
    while (curr) {
      parts.unshift(curr.name);
      curr = curr.parentCategory;
    }
    return 'Home > ' + parts.join(' > ');
  };

  const isPaperSaved = (paperId) => {
    if (!user || !user.savedPapers || !Array.isArray(user.savedPapers)) return false;
    const pId = String(paperId);
    return user.savedPapers.some((item) => {
      if (!item) return false;
      const itemId = typeof item === 'object' ? String(item._id || item) : String(item);
      return itemId === pId;
    });
  };

  const isSearchActive = search.trim() !== '';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <SEO
        title="Dashboard Library | JIM Exam Vault - Jagran Institute of Management"
        description="Access Class Test Papers (CT-1 & CT-2) and AKTU Previous Year Question Papers for Jagran Institute of Management."
        canonical="https://jim-exam-vault.vercel.app/dashboard"
      />
      <Navbar />


      <main className="flex-1 max-w-7xl w-full mx-auto p-3.5 sm:p-6 lg:p-8">
        {/* Header & Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <h1 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <span>Exam Papers Library</span>
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">
              {isSearchActive
                ? `Global search results for "${search}"`
                : 'Select a semester folder or paper to view/download'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search papers, subjects, folders..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700/80 focus:border-blue-500 rounded-2xl py-2 pl-10 pr-10 text-sm text-slate-100 placeholder-slate-500 outline-none"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-3 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {user?.role === 'admin' && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsFolderModalOpen(true)}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold rounded-2xl shadow-lg shadow-blue-500/20 transition whitespace-nowrap"
                >
                  <FolderPlus className="w-4 h-4" />
                  <span>New Folder</span>
                </button>

                {currentCategory && (
                  <button
                    onClick={() => setIsPaperModalOpen(true)}
                    className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold rounded-2xl shadow-lg shadow-indigo-500/20 transition whitespace-nowrap"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Upload Paper</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* View Mode Switcher (All vs Saved Papers) */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 mb-6">
          <button
            onClick={() => setViewMode('all')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition ${
              viewMode === 'all'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>All Folders & Papers</span>
          </button>

          {user && (
            <button
              onClick={() => setViewMode('saved')}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition ${
                viewMode === 'saved'
                  ? 'bg-amber-600 text-white shadow-lg shadow-amber-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-amber-400 border border-slate-800'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${user.savedPapers?.length > 0 ? 'fill-amber-400 text-amber-400' : ''}`} />
              <span>Saved Papers</span>
              {user.savedPapers?.length > 0 && (
                <span className="px-2 py-0.5 text-xs bg-amber-500/20 text-amber-300 rounded-full font-bold">
                  {user.savedPapers.length}
                </span>
              )}
            </button>
          )}
        </div>

        {/* Breadcrumb Bar (Available in All mode) */}
        {viewMode === 'all' && (
          <div className="glass-panel px-4 py-3 rounded-2xl mb-8 flex items-center gap-2 overflow-x-auto text-sm border border-slate-800">
            <button
              onClick={() => handleBreadcrumbClick(-1)}
              className={`flex items-center gap-1.5 transition font-medium whitespace-nowrap ${
                breadcrumbs.length === 0 && !isSearchActive
                  ? 'text-blue-400 font-semibold'
                  : 'text-slate-400 hover:text-blue-400'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>Home</span>
            </button>

            {!isSearchActive &&
              breadcrumbs.map((crumb, index) => (
                <div key={crumb._id} className="flex items-center gap-2 shrink-0">
                  <ChevronRight className="w-4 h-4 text-slate-600" />
                  <button
                    onClick={() => handleBreadcrumbClick(index)}
                    className={`font-medium transition whitespace-pre-wrap ${
                      index === breadcrumbs.length - 1
                        ? 'text-blue-400 font-semibold'
                        : 'text-slate-400 hover:text-blue-400'
                    }`}
                  >
                    {crumb.name}
                  </button>
                </div>
              ))}

            {isSearchActive && (
              <div className="flex items-center gap-2 text-slate-500 shrink-0">
                <ChevronRight className="w-4 h-4" />
                <span className="text-amber-400 font-medium">Search Results</span>
              </div>
            )}
          </div>
        )}

        {/* Content Section */}
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Folders Section */}
            {categories.length > 0 && viewMode === 'all' && (
              <div>
                <h2 className="text-xs sm:text-sm font-bold text-slate-300 uppercase tracking-wider mb-4 flex items-center justify-between">
                  <span>{isSearchActive ? 'Matching Folders' : 'Folders'}</span>
                  <span className="text-xs font-normal text-slate-400">{categories.length} {categories.length === 1 ? 'folder' : 'folders'}</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {categories.map((cat) => (
                    <div
                      key={cat._id}
                      onClick={() => handleFolderClick(cat)}
                      className="relative glass-card p-5 sm:p-6 rounded-2xl cursor-pointer flex flex-col justify-between group hover:border-blue-500/50 hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-200"
                    >
                      {user?.role === 'admin' && (
                        <div className="absolute top-3 right-3 flex items-center gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900/90 backdrop-blur-md p-1 rounded-xl border border-slate-700/60 shadow-lg z-10">
                          <button
                            onClick={(e) => handleOpenEditFolder(cat, e)}
                            title="Rename Folder"
                            className="text-slate-400 hover:text-amber-400 p-1.5 rounded-lg hover:bg-slate-800 transition"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => handleDeleteCategory(cat._id, e)}
                            title="Delete Folder"
                            className="text-slate-400 hover:text-red-400 p-1.5 rounded-lg hover:bg-slate-800 transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}

                      <div className="flex items-start gap-4 min-w-0 mb-2">
                        <div className="p-3.5 bg-blue-500/10 text-blue-400 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors shrink-0 mt-0.5">
                          <Folder className="w-6 h-6 fill-blue-500/20 group-hover:fill-white/20" />
                        </div>
                        <div className="min-w-0 flex-1 pr-4">
                          <h3
                            className="font-bold text-slate-100 group-hover:text-blue-400 transition text-base sm:text-lg leading-snug break-words whitespace-pre-wrap"
                          >
                            {cat.name}
                          </h3>
                          {cat.description && (
                            <p
                              className="text-sm text-slate-300 mt-1.5 leading-relaxed break-words whitespace-pre-wrap"
                            >
                              {cat.description}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Location Badge for Search Results */}
                      {isSearchActive && (
                        <div className="pt-3 mt-2 border-t border-slate-800/80">
                          <span className="text-xs text-slate-300 flex items-center gap-1.5 font-mono break-all">
                            <MapPin className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                            <span>{getFolderPath(cat.parentCategory)}</span>
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Papers Section */}
            {papers.length > 0 && (
              <div>
                <h2 className="text-xs sm:text-sm font-bold text-slate-300 uppercase tracking-wider mb-4 flex items-center justify-between">
                  <span>{viewMode === 'saved' ? 'Your Saved Question Papers' : isSearchActive ? 'Matching Exam Papers' : 'Exam Papers'}</span>
                  <span className="text-xs font-normal text-slate-400">{papers.length} {papers.length === 1 ? 'paper' : 'papers'}</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {papers.map((paper) => (
                    <div
                      key={paper._id}
                      className="glass-card p-5 rounded-2xl flex flex-col justify-between border border-slate-800 hover:border-slate-700/80 hover:shadow-lg transition-all duration-200"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <div className="p-3 bg-red-500/10 text-red-400 rounded-xl border border-red-500/20 shrink-0">
                            <FileText className="w-6 h-6" />
                          </div>

                          <div className="flex items-center gap-2 max-w-[75%] justify-end">
                            <span className="text-xs sm:text-sm font-semibold px-3 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full truncate" title={paper.subject}>
                              {paper.subject}
                            </span>
                            {user && (
                              <button
                                onClick={(e) => handleToggleBookmark(paper._id, e)}
                                title={isPaperSaved(paper._id) ? "Remove from Saved" : "Save Paper"}
                                className={`p-1.5 rounded-xl border transition-all ${
                                  isPaperSaved(paper._id)
                                    ? 'bg-amber-500/20 text-amber-400 border-amber-500/40 hover:bg-amber-500/30'
                                    : 'bg-slate-800/80 text-slate-400 border-slate-700/80 hover:text-amber-400 hover:bg-slate-700'
                                }`}
                              >
                                <Bookmark className={`w-4 h-4 ${isPaperSaved(paper._id) ? 'fill-amber-400 text-amber-400' : ''}`} />
                              </button>
                            )}
                          </div>
                        </div>

                        <h3 className="font-bold text-slate-100 text-base sm:text-lg mb-1.5 leading-snug break-words">
                          {paper.title}
                        </h3>
                        <p className="text-sm text-slate-300 mb-3">{paper.semester}</p>

                        {/* Location Path Badge (Clickable to jump directly to folder) */}
                        {paper.category && (
                          <button
                            onClick={() => handleJumpToCategory(paper.category._id)}
                            title="Click to open this folder"
                            className="w-full text-left p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-blue-500/40 text-xs text-blue-300 hover:text-blue-200 flex items-center gap-1.5 transition mb-3 group"
                          >
                            <MapPin className="w-3.5 h-3.5 text-blue-400 group-hover:scale-110 transition-transform shrink-0" />
                            <span className="font-medium break-all line-clamp-1">{getFolderPath(paper.category)}</span>
                          </button>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-slate-800 gap-2">
                        <div className="flex items-center gap-2 flex-1">
                          <button
                            onClick={() => setPreviewPaper(paper)}
                            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-blue-600/20 hover:text-blue-400 text-slate-300 text-xs sm:text-sm font-semibold rounded-xl border border-slate-700 transition"
                          >
                            <Eye className="w-4 h-4 shrink-0" />
                            <span>Preview</span>
                          </button>
                          <button
                            onClick={() => handleDownloadPaper(paper)}
                            disabled={downloadingId === paper._id}
                            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white text-xs sm:text-sm font-semibold rounded-xl border border-blue-500/30 transition disabled:opacity-50"
                          >
                            {downloadingId === paper._id ? (
                              <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin shrink-0"></div>
                            ) : (
                              <Download className="w-4 h-4 shrink-0" />
                            )}
                            <span>{downloadingId === paper._id ? 'Downloading...' : 'Download'}</span>
                          </button>
                        </div>

                        {user?.role === 'admin' && (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleOpenEditPaper(paper)}
                              title="Edit Paper Details"
                              className="text-slate-500 hover:text-amber-400 p-1.5 rounded-lg hover:bg-slate-800 transition"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeletePaper(paper._id)}
                              title="Delete Paper"
                              className="text-slate-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-slate-800 transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {categories.length === 0 && papers.length === 0 && (
              <div className="text-center py-16 glass-panel rounded-3xl border border-slate-800">
                {viewMode === 'saved' ? (
                  <Bookmark className="w-12 h-12 text-amber-500/50 mx-auto mb-3" />
                ) : (
                  <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                )}
                <h3 className="text-lg font-bold text-slate-300">
                  {viewMode === 'saved'
                    ? 'No saved papers yet'
                    : isSearchActive
                    ? `No results for "${search}"`
                    : 'No folders or papers found'}
                </h3>
                <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                  {viewMode === 'saved' ? (
                    'Click the bookmark icon on any question paper to save it here for quick access!'
                  ) : isSearchActive ? (
                    'Try searching with a different paper title, subject, or folder name.'
                  ) : currentCategory ? (
                    'This folder is empty. Upload papers or create subfolders!'
                  ) : (
                    'Get started by creating your first folder (e.g. MCA 1 Sem).'
                  )}
                </p>
                {viewMode === 'saved' && (
                  <button
                    onClick={() => setViewMode('all')}
                    className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl transition"
                  >
                    <span>Browse All Question Papers</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modals */}
      <CreateFolderModal
        isOpen={isFolderModalOpen}
        onClose={() => setIsFolderModalOpen(false)}
        parentCategory={currentCategory}
        onFolderCreated={() => fetchData(currentCategory, search)}
      />

      <UploadPaperModal
        isOpen={isPaperModalOpen}
        onClose={() => setIsPaperModalOpen(false)}
        currentCategory={currentCategory}
        onPaperUploaded={() => fetchData(currentCategory, search)}
      />

      <EditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        target={editTarget}
        itemType={editType}
        onUpdated={() => fetchData(currentCategory, search)}
      />

      <PdfPreviewModal
        paper={previewPaper}
        onClose={() => setPreviewPaper(null)}
      />

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Dashboard;

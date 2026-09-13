import { useState, useEffect } from 'react';
import API from '../services/api';
import { X, Download, ZoomIn, ZoomOut, RotateCcw, FileText, Image as ImageIcon, ExternalLink, Layers, FileCode } from 'lucide-react';

const getCloudinaryPageUrl = (fileUrl, pageNum = 1) => {
  if (!fileUrl || typeof fileUrl !== 'string') return fileUrl;
  if (!fileUrl.includes('/upload/')) return fileUrl;
  return fileUrl
    .replace('/upload/', `/upload/w_1200,f_auto,q_auto,pg_${pageNum}/`)
    .replace(/\.pdf$/i, '.jpg');
};

const PdfPreviewModal = ({ paper, onClose }) => {
  const [zoom, setZoom] = useState(100);
  const [downloading, setDownloading] = useState(false);
  const [pageCount, setPageCount] = useState(paper?.pageCount || 1);

  const isImageFile = paper ? /\.(jpg|jpeg|png|webp)$/i.test(paper.fileUrl) : false;
  const isCloudinary = paper ? paper.fileUrl.includes('/upload/') : false;
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  // Use 'images' viewMode by default on mobile or if Cloudinary PDF, 'iframe' on desktop
  const [viewMode, setViewMode] = useState(
    isImageFile ? 'images' : isMobile || isCloudinary ? 'images' : 'iframe'
  );

  useEffect(() => {
    if (paper && paper._id) {
      // Track view
      API.post(`/papers/track-view/${paper._id}`).catch((err) => {
        console.warn('View tracking error:', err.message);
      });

      // Fetch dynamic page count if not present
      if (!isImageFile && isCloudinary) {
        API.get(`/papers/info/${paper._id}`)
          .then((res) => {
            if (res.data && res.data.pageCount) {
              setPageCount(res.data.pageCount);
            }
          })
          .catch((e) => console.warn('Fetch info error:', e.message));
      }
    }
  }, [paper]);

  if (!paper) return null;

  let token = null;
  try {
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsed = JSON.parse(userData);
      token = parsed.token;
    }
  } catch (e) {
    console.error('Token extraction error:', e);
  }

  const viewUrl = paper._id
    ? `/api/papers/view/${paper._id}${token ? `?token=${encodeURIComponent(token)}` : ''}`
    : paper.fileUrl;

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 25, 250));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 25, 50));
  const handleResetZoom = () => setZoom(100);

  const handleOpenFile = () => {
    if (paper && paper._id) {
      API.post(`/papers/track-download/${paper._id}`).catch((err) => {
        console.warn('Track download error:', err.message);
      });
    }
    const targetUrl = paper._id
      ? `/api/papers/view/${paper._id}?download=true${token ? `&token=${encodeURIComponent(token)}` : ''}`
      : paper.fileUrl;
    window.open(targetUrl, '_blank');
  };

  const handleDownload = async () => {
    setDownloading(true);
    if (paper && paper._id) {
      API.post(`/papers/track-download/${paper._id}`).catch((err) => {
        console.warn('Track download error:', err.message);
      });
    }
    try {
      const response = await API.get(`/papers/download/${paper._id}`, {
        responseType: 'blob',
      });
      const blob = new Blob([response.data], {
        type: response.headers['content-type'] || 'application/pdf',
      });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      const ext = paper.fileUrl.substring(paper.fileUrl.lastIndexOf('.')) || '.pdf';
      link.setAttribute('download', `${paper.title}${ext}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.error('Download error:', err);
      handleOpenFile();
    } finally {
      setDownloading(false);
    }
  };

  const pagesArray = Array.from({ length: Math.max(pageCount, 1) }, (_, i) => i + 1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-1 sm:p-4 bg-slate-950/90 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-6xl h-[96vh] sm:h-[92vh] glass-panel rounded-2xl sm:rounded-3xl border border-slate-700 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-3 sm:p-5 border-b border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/90">
          <div className="flex items-center justify-between gap-3 min-w-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-2 sm:p-2.5 bg-blue-600/20 text-blue-400 rounded-xl border border-blue-500/30 shrink-0">
                {isImageFile ? <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5" /> : <FileText className="w-4 h-4 sm:w-5 sm:h-5" />}
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-sm sm:text-lg text-white truncate">{paper.title}</h3>
                <p className="text-[11px] sm:text-xs text-slate-300 truncate">
                  <span className="text-blue-400 font-semibold">{paper.subject}</span> • {paper.semester}
                  {!isImageFile && pageCount > 1 && ` • ${pageCount} Pages`}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="sm:hidden p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Controls Bar */}
          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 sm:gap-3 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-800">
            {/* View Mode Toggle for Cloudinary PDFs */}
            {!isImageFile && isCloudinary && (
              <div className="flex items-center bg-slate-800 border border-slate-700 rounded-xl p-1 text-slate-300 text-xs">
                <button
                  onClick={() => setViewMode('images')}
                  className={`px-2.5 py-1.5 rounded-lg transition font-medium flex items-center gap-1 ${
                    viewMode === 'images' ? 'bg-blue-600 text-white shadow' : 'hover:text-white'
                  }`}
                  title="View pages as high-resolution images"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Page View</span>
                </button>
                <button
                  onClick={() => setViewMode('iframe')}
                  className={`px-2.5 py-1.5 rounded-lg transition font-medium flex items-center gap-1 ${
                    viewMode === 'iframe' ? 'bg-blue-600 text-white shadow' : 'hover:text-white'
                  }`}
                  title="View raw PDF file"
                >
                  <FileCode className="w-3.5 h-3.5" />
                  <span>Native PDF</span>
                </button>
              </div>
            )}

            {/* Zoom Controls */}
            {(isImageFile || viewMode === 'images') && (
              <div className="flex items-center bg-slate-800 border border-slate-700 rounded-xl p-1 text-slate-300">
                <button
                  onClick={handleZoomOut}
                  title="Zoom Out"
                  className="p-1.5 hover:bg-slate-700 hover:text-white rounded-lg transition"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono px-2 text-slate-400">{zoom}%</span>
                <button
                  onClick={handleZoomIn}
                  title="Zoom In"
                  className="p-1.5 hover:bg-slate-700 hover:text-white rounded-lg transition"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  onClick={handleResetZoom}
                  title="Reset Size"
                  className="p-1.5 hover:bg-slate-700 hover:text-white rounded-lg transition border-l border-slate-700 ml-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <button
              onClick={handleOpenFile}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-semibold rounded-xl border border-slate-700 transition"
              title="Open document directly in new browser tab"
            >
              <ExternalLink className="w-4 h-4 text-blue-400" />
              <span className="hidden sm:inline">Open File</span>
            </button>

            <button
              onClick={handleDownload}
              disabled={downloading}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-lg shadow-blue-500/20 transition disabled:opacity-50"
            >
              {downloading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>{downloading ? 'Downloading...' : 'Download'}</span>
            </button>

            <button
              onClick={onClose}
              className="hidden sm:block p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Document Container */}
        <div className="flex-1 bg-slate-950/95 overflow-auto p-2 sm:p-6 flex flex-col items-center gap-6">
          {viewMode === 'images' ? (
            <div
              className="w-full flex flex-col items-center gap-6 transition-transform duration-200"
              style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
            >
              {isImageFile ? (
                <img
                  src={paper.fileUrl}
                  alt={paper.title}
                  className="max-w-full h-auto object-contain rounded-2xl shadow-2xl border border-slate-800"
                />
              ) : (
                pagesArray.map((pageNum) => (
                  <div
                    key={pageNum}
                    className="w-full max-w-4xl flex flex-col items-center bg-slate-900/60 p-2 sm:p-4 rounded-2xl border border-slate-800 shadow-xl"
                  >
                    {pageCount > 1 && (
                      <div className="text-xs font-semibold text-slate-400 mb-2 self-start px-2 py-0.5 bg-slate-800/80 rounded-lg border border-slate-700/60">
                        Page {pageNum} of {pageCount}
                      </div>
                    )}
                    <img
                      src={getCloudinaryPageUrl(paper.fileUrl, pageNum)}
                      alt={`${paper.title} - Page ${pageNum}`}
                      onError={() => {
                        if (pageNum === 1) setViewMode('iframe');
                      }}
                      className="w-full h-auto object-contain rounded-xl shadow-md border border-slate-700/40 bg-white"
                      loading="lazy"
                    />
                  </div>
                ))
              )}
            </div>
          ) : (
            <iframe
              src={viewUrl}
              title={paper.title}
              className="w-full h-full border-none rounded-xl bg-white shadow-2xl"
              allowFullScreen
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default PdfPreviewModal;

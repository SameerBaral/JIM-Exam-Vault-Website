import { useState, useEffect } from 'react';
import API from '../services/api';
import { X, Download, ZoomIn, ZoomOut, RotateCcw, FileText, Image as ImageIcon, ExternalLink, Layers, Eye } from 'lucide-react';

const PdfPreviewModal = ({ paper, onClose }) => {
  const [zoom, setZoom] = useState(100);
  const [downloading, setDownloading] = useState(false);
  const [totalPages, setTotalPages] = useState(paper?.pageCount || 1);
  const [viewType, setViewType] = useState('images'); // 'images' or 'pdf'

  useEffect(() => {
    let isMounted = true;
    if (paper && paper._id) {
      if (paper.pageCount && paper.pageCount > 1) {
        setTotalPages(paper.pageCount);
      } else {
        API.get(`/papers/info/${paper._id}`)
          .then(({ data }) => {
            if (isMounted && data && data.pageCount) {
              setTotalPages(data.pageCount);
            }
          })
          .catch((err) => console.warn('Error fetching paper info:', err));
      }
    }
    return () => {
      isMounted = false;
    };
  }, [paper]);

  if (!paper) return null;

  const isImageFile = /\.(jpg|jpeg|png|webp)$/i.test(paper.fileUrl);
  const isCloudinaryImagePdf = paper.fileUrl.includes('/image/upload/') && paper.fileUrl.toLowerCase().endsWith('.pdf');

  // Stream URL via backend proxy so Chrome PDF viewer opens native multi-page PDF without 401 error
  const viewUrl = paper._id ? `/api/papers/view/${paper._id}` : paper.fileUrl;

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 25, 250));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 25, 50));
  const handleResetZoom = () => setZoom(100);

  const handleDownload = async () => {
    setDownloading(true);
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
      window.open(viewUrl, '_blank');
    } finally {
      setDownloading(false);
    }
  };

  const getPageUrl = (pgNum) => {
    if (isCloudinaryImagePdf) {
      return paper.fileUrl
        .replace('/image/upload/', `/image/upload/pg_${pgNum}/`)
        .replace(/\.pdf$/i, '.jpg');
    }
    return paper.fileUrl;
  };

  const effectiveTotalPages = isImageFile ? 1 : totalPages;
  const pagesList = Array.from({ length: effectiveTotalPages }, (_, i) => i + 1);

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
                  {!isImageFile && (
                    <span className="ml-2 text-amber-400 font-medium">({effectiveTotalPages} {effectiveTotalPages === 1 ? 'Page' : 'Pages'})</span>
                  )}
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
            {/* View Mode Selector for PDFs */}
            {!isImageFile && (
              <div className="flex items-center bg-slate-950 p-1 border border-slate-800 rounded-xl text-xs">
                <button
                  onClick={() => setViewType('images')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium transition ${
                    viewType === 'images' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Scroll Pages</span>
                </button>
                <button
                  onClick={() => setViewType('pdf')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium transition ${
                    viewType === 'pdf' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Native PDF</span>
                </button>
              </div>
            )}

            {/* Zoom Controls */}
            {viewType === 'images' && (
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

            <a
              href={viewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-semibold rounded-xl border border-slate-700 transition"
              title="Open document directly in new browser tab"
            >
              <ExternalLink className="w-4 h-4 text-blue-400" />
              <span className="hidden sm:inline">Open File</span>
            </a>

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

        {/* Scrollable Document Container */}
        <div className="flex-1 bg-slate-950/95 overflow-y-auto p-3 sm:p-6 space-y-6 scrollbar-thin">
          {isImageFile ? (
            <div className="w-full flex items-center justify-center">
              <img
                src={paper.fileUrl}
                alt={paper.title}
                style={{
                  transform: `scale(${zoom / 100})`,
                  transformOrigin: 'top center',
                }}
                className="max-w-4xl w-full h-auto object-contain rounded-2xl shadow-2xl transition-transform duration-200 border border-slate-800"
              />
            </div>
          ) : viewType === 'pdf' ? (
            <iframe
              src={viewUrl}
              title={paper.title}
              className="w-full h-full min-h-[75vh] border-none rounded-xl bg-white shadow-2xl"
              allowFullScreen
            />
          ) : (
            <div className="w-full max-w-4xl mx-auto space-y-6">
              {pagesList.map((pgNum) => (
                <div
                  key={pgNum}
                  className="flex flex-col items-center bg-slate-900/90 border border-slate-800 p-2 sm:p-4 rounded-2xl shadow-2xl relative"
                >
                  <div className="w-full flex items-center justify-between px-3 py-1.5 mb-2 text-xs font-semibold text-slate-400 bg-slate-950/60 rounded-xl border border-slate-800/80">
                    <span>Page {pgNum} of {effectiveTotalPages}</span>
                    <span className="text-blue-400 truncate max-w-[200px] sm:max-w-md">{paper.title}</span>
                  </div>
                  <div className="w-full overflow-hidden flex justify-center">
                    <img
                      src={getPageUrl(pgNum)}
                      alt={`Page ${pgNum}`}
                      loading={pgNum <= 2 ? 'eager' : 'lazy'}
                      style={{
                        transform: `scale(${zoom / 100})`,
                        transformOrigin: 'top center',
                      }}
                      className="w-full h-auto max-w-none sm:max-w-full object-contain rounded-xl shadow-lg border border-slate-700/50 bg-white transition-transform duration-200"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PdfPreviewModal;

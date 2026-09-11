import { useState } from 'react';
import toast from 'react-hot-toast';
import API from '../services/api';
import { UploadCloud, X, AlertCircle, FileText } from 'lucide-react';

const UploadPaperModal = ({ isOpen, onClose, currentCategory, onPaperUploaded }) => {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [semester, setSemester] = useState('MCA 1 Sem');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      const errMsg = 'Please select a PDF file';
      setError(errMsg);
      toast.error(errMsg);
      return;
    }

    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('title', title);
    formData.append('subject', subject);
    formData.append('semester', semester);
    formData.append('categoryId', currentCategory?._id);
    formData.append('file', file);

    try {
      await API.post('/papers', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      toast.success('Paper uploaded successfully!');
      setTitle('');
      setSubject('');
      setFile(null);
      onPaperUploaded();
      onClose();
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to upload paper';
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-md glass-panel p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-700 shadow-2xl relative my-auto max-h-[92vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-indigo-600/20 text-indigo-400 rounded-2xl border border-indigo-500/30">
            <UploadCloud className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg sm:text-xl text-white">Upload Question Paper</h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
              Folder: <span className="text-indigo-400 font-semibold">{currentCategory?.name}</span>
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-2 text-red-400 text-sm">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs sm:text-sm font-semibold text-slate-300 uppercase tracking-wider mb-1.5">Paper Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Data Structures CT-1 Paper 2025"
              className="w-full bg-slate-900/80 border border-slate-700 focus:border-indigo-500 rounded-xl py-2.5 px-4 text-slate-100 placeholder-slate-500 outline-none text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-300 uppercase tracking-wider mb-1.5">Subject</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Data Structures"
                className="w-full bg-slate-900/80 border border-slate-700 focus:border-indigo-500 rounded-xl py-2.5 px-4 text-slate-100 placeholder-slate-500 outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-300 uppercase tracking-wider mb-1.5">Semester</label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 rounded-xl py-2.5 px-3 text-slate-100 outline-none text-sm"
              >
                <option value="MCA 1 Sem">MCA 1 Sem</option>
                <option value="MCA 2 Sem">MCA 2 Sem</option>
                <option value="MCA 3 Sem">MCA 3 Sem</option>
                <option value="MCA 4 Sem">MCA 4 Sem</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Select PDF File</label>
            <div className="border-2 border-dashed border-slate-700 hover:border-indigo-500/50 rounded-2xl p-4 text-center cursor-pointer transition bg-slate-900/40">
              <input
                type="file"
                accept=".pdf,image/*"
                onChange={(e) => setFile(e.target.files[0])}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center gap-2">
                <FileText className="w-8 h-8 text-indigo-400" />
                <span className="text-sm font-medium text-slate-300">
                  {file ? file.name : 'Click to choose PDF or Image'}
                </span>
                <span className="text-xs text-slate-500">Max file size: 10MB</span>
              </label>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-xl border border-slate-700 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl shadow-lg shadow-indigo-500/25 transition disabled:opacity-50"
            >
              {loading ? 'Uploading...' : 'Upload Paper'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadPaperModal;

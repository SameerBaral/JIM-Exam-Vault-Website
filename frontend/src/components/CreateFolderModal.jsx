import { useState } from 'react';
import toast from 'react-hot-toast';
import API from '../services/api';
import { FolderPlus, X, AlertCircle } from 'lucide-react';

const CreateFolderModal = ({ isOpen, onClose, parentCategory, onFolderCreated }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await API.post('/categories', {
        name,
        description,
        parentCategory: parentCategory?._id || null,
      });
      toast.success('Folder created successfully!');
      setName('');
      setDescription('');
      onFolderCreated();
      onClose();
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to create folder';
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
          <div className="p-3 bg-blue-600/20 text-blue-400 rounded-2xl border border-blue-500/30">
            <FolderPlus className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg sm:text-xl text-white">Create New Folder</h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
              Inside: <span className="text-blue-400 font-semibold">{parentCategory ? parentCategory.name : 'Root Directory'}</span>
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
            <label className="block text-xs sm:text-sm font-semibold text-slate-300 uppercase tracking-wider mb-1.5">Folder Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. MCA 1 Sem CT-1 Papers"
              className="w-full bg-slate-900/80 border border-slate-700 focus:border-blue-500 rounded-xl py-2.5 px-4 text-slate-100 placeholder-slate-500 outline-none text-sm"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-slate-300 uppercase tracking-wider mb-1.5">Description (Optional)</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Contains all subject papers for CT-1"
              className="w-full bg-slate-900/80 border border-slate-700 focus:border-blue-500 rounded-xl py-2.5 px-4 text-slate-100 placeholder-slate-500 outline-none text-sm"
            />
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
              className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl shadow-lg shadow-blue-500/25 transition disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Folder'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateFolderModal;

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import API from '../services/api';
import { Edit3, X, AlertCircle } from 'lucide-react';

const EditModal = ({ isOpen, onClose, target, itemType, onUpdated }) => {
  const [nameOrTitle, setNameOrTitle] = useState('');
  const [descriptionOrSubject, setDescriptionOrSubject] = useState('');
  const [semester, setSemester] = useState('MCA 1 Sem');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (target) {
      if (itemType === 'folder') {
        setNameOrTitle(target.name || '');
        setDescriptionOrSubject(target.description || '');
      } else if (itemType === 'paper') {
        setNameOrTitle(target.title || '');
        setDescriptionOrSubject(target.subject || '');
        setSemester(target.semester || 'MCA 1 Sem');
      }
    }
  }, [target, itemType]);

  if (!isOpen || !target) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (itemType === 'folder') {
        await API.put(`/categories/${target._id}`, {
          name: nameOrTitle,
          description: descriptionOrSubject,
        });
        toast.success('Folder updated successfully!');
      } else if (itemType === 'paper') {
        await API.put(`/papers/${target._id}`, {
          title: nameOrTitle,
          subject: descriptionOrSubject,
          semester: semester,
        });
        toast.success('Paper details updated successfully!');
      }
      onUpdated();
      onClose();
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to update details';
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
          <div className="p-3 bg-amber-500/20 text-amber-400 rounded-2xl border border-amber-500/30">
            <Edit3 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg sm:text-xl text-white">
              {itemType === 'folder' ? 'Rename Folder' : 'Edit Paper Details'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">Update information in database</p>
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
            <label className="block text-xs sm:text-sm font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              {itemType === 'folder' ? 'Folder Name' : 'Paper Title'}
            </label>
            <input
              type="text"
              required
              value={nameOrTitle}
              onChange={(e) => setNameOrTitle(e.target.value)}
              className="w-full bg-slate-900/80 border border-slate-700 focus:border-amber-500 rounded-xl py-2.5 px-4 text-slate-100 placeholder-slate-500 outline-none text-sm"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              {itemType === 'folder' ? 'Description (Optional)' : 'Subject Name'}
            </label>
            <input
              type="text"
              required={itemType === 'paper'}
              value={descriptionOrSubject}
              onChange={(e) => setDescriptionOrSubject(e.target.value)}
              className="w-full bg-slate-900/80 border border-slate-700 focus:border-amber-500 rounded-xl py-2.5 px-4 text-slate-100 placeholder-slate-500 outline-none text-sm"
            />
          </div>

          {itemType === 'paper' && (
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-300 uppercase tracking-wider mb-1.5">Semester</label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 focus:border-amber-500 rounded-xl py-2.5 px-3 text-slate-100 outline-none"
              >
                <option value="MCA 1 Sem">MCA 1 Sem</option>
                <option value="MCA 2 Sem">MCA 2 Sem</option>
                <option value="MCA 3 Sem">MCA 3 Sem</option>
                <option value="MCA 4 Sem">MCA 4 Sem</option>
              </select>
            </div>
          )}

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
              className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-medium rounded-xl shadow-lg shadow-amber-500/25 transition disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditModal;

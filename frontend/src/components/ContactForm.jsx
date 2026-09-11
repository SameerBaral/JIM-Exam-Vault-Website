import { useState, useContext, useEffect } from 'react';
import toast from 'react-hot-toast';
import { AuthContext } from '../context/AuthContext';
import API from '../services/api';
import { Mail, Phone, User, MessageSquare, Send, CheckCircle2, AlertCircle } from 'lucide-react';

const ContactForm = ({ onClose }) => {
  const { user } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    name: user && user.role !== 'admin' ? user.name : '',
    email: user && user.role !== 'admin' ? user.email : '',
    mobile: '',
    message: '',
  });

  useEffect(() => {
    if (user && user.role !== 'admin') {
      setFormData((prev) => ({
        ...prev,
        name: prev.name || user.name || '',
        email: prev.email || user.email || '',
      }));
    }
  }, [user]);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'mobile') {
      const numericVal = value.replace(/\D/g, '').slice(0, 10);
      setFormData((prev) => ({ ...prev, mobile: numericVal }));
    } else if (name === 'message') {
      setFormData((prev) => ({ ...prev, message: value.slice(0, 500) }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.mobile.length !== 10) {
      const errMsg = 'Mobile number must be exactly 10 digits.';
      setError(errMsg);
      toast.error(errMsg);
      return;
    }

    if (formData.message.trim().length > 500) {
      const errMsg = 'Query message cannot exceed 500 characters.';
      setError(errMsg);
      toast.error(errMsg);
      return;
    }

    setLoading(true);

    try {
      const { data } = await API.post('/contact', formData);
      const successMsg = data.message || 'Your query has been submitted successfully!';
      setSuccess(successMsg);
      toast.success('Query sent to Admin successfully!');

      // Notify Navbar in real-time to increment unread counter for Admin
      window.dispatchEvent(new Event('queryUpdated'));

      setFormData({
        name: user && user.role !== 'admin' ? user.name : '',
        email: user && user.role !== 'admin' ? user.email : '',
        mobile: '',
        message: '',
      });

      if (onClose) {
        setTimeout(() => {
          onClose();
        }, 1500);
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to submit query. Please try again.';
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto glass-panel p-6 sm:p-10 rounded-3xl border border-slate-800 shadow-2xl relative">
      <div className="text-center max-w-xl mx-auto mb-8">
        <div className="inline-flex p-3 bg-blue-600/10 text-blue-400 rounded-2xl border border-blue-500/20 mb-3">
          <MessageSquare className="w-6 h-6" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Have Questions or Need Help?</h2>
        <p className="text-sm text-slate-400 mt-2">
          Fill out the form below with your name, 10-digit mobile number, and query. Admin will review your message.
        </p>
      </div>

      {success && (
        <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-3 text-emerald-400 text-sm animate-fade-in">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center gap-3 text-red-400 text-sm animate-pulse">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Your Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Rahul Sharma"
                className="w-full bg-slate-900/80 border border-slate-700/80 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 rounded-2xl py-2.5 pl-10 pr-4 text-slate-100 placeholder-slate-500 text-sm outline-none transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="rahul@example.com"
                className="w-full bg-slate-900/80 border border-slate-700/80 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 rounded-2xl py-2.5 pl-10 pr-4 text-slate-100 placeholder-slate-500 text-sm outline-none transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Mobile Number (10 Digits)
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="tel"
                name="mobile"
                required
                maxLength={10}
                value={formData.mobile}
                onChange={handleChange}
                placeholder="e.g. 9876543210"
                className="w-full bg-slate-900/80 border border-slate-700/80 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 rounded-2xl py-2.5 pl-10 pr-4 text-slate-100 placeholder-slate-500 text-sm outline-none transition"
              />
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Your Problem / Query
            </label>
            <span className={`text-xs font-mono ${formData.message.length >= 480 ? 'text-amber-400 font-bold' : 'text-slate-400'}`}>
              {formData.message.length} / 500 chars (max ~100 words)
            </span>
          </div>
          <textarea
            name="message"
            required
            rows="4"
            maxLength={500}
            value={formData.message}
            onChange={handleChange}
            placeholder="Write your question, missing paper request, or issue here (max 500 characters / 100 words)..."
            className="w-full bg-slate-900/80 border border-slate-700/80 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 rounded-2xl p-4 text-slate-100 placeholder-slate-500 text-sm outline-none transition resize-none"
          ></textarea>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 px-6 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-2xl shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 transition disabled:opacity-50"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Submit Message</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default ContactForm;

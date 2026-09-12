import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { GoogleLogin } from '@react-oauth/google';
import { AuthContext } from '../context/AuthContext';
import { BookOpen, User, Lock, Eye, EyeOff, ShieldCheck, Sparkles } from 'lucide-react';

const Login = () => {
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { login, googleLogin } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const resData = await login(username, password);
      const userRole = resData?.user?.role || (username.toLowerCase() === 'admin' ? 'admin' : 'student');
      if (userRole === 'admin') {
        toast.success('Admin logged in successfully!');
      } else {
        toast.success('User logged in successfully!');
      }
      navigate('/dashboard');
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Invalid username or password';
      toast.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    if (!credentialResponse.credential) {
      toast.error('Google Sign In failed: No credential received');
      return;
    }
    try {
      const resData = await googleLogin(credentialResponse.credential);
      toast.success(`Welcome, ${resData.name || 'User'}!`);
      navigate('/dashboard');
    } catch (err) {
      console.error('Google Login Error:', err);
      toast.error(err.response?.data?.message || 'Google Sign In failed');
    }
  };

  const handleGoogleError = () => {
    toast.error('Google Sign In failed or was closed');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 relative overflow-hidden">
      {/* Glow Effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-md glass-panel p-8 rounded-3xl shadow-2xl relative z-10 border border-slate-700/60 text-center">
        <Link to="/" className="inline-flex p-3.5 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl shadow-xl shadow-blue-500/20 mb-4 group hover:scale-105 transition-transform">
          <BookOpen className="w-8 h-8 text-white" />
        </Link>
        <h2 className="text-2xl font-black text-white tracking-wide">JIM Exam Vault</h2>
        <p className="text-sm text-slate-400 mt-1 mb-8">Official Student Resource Vault for Previous CT Papers</p>

        {/* Primary Google Auth Section */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 mb-6 shadow-inner">
          <div className="flex items-center justify-center gap-2 text-xs font-semibold text-blue-400 mb-4">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Instant Google Account Login</span>
          </div>

          <div className="flex justify-center w-full overflow-hidden rounded-2xl mb-3">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              theme="filled_black"
              shape="pill"
              text="continue_with"
              width="100%"
            />
          </div>

          <p className="text-[11px] text-slate-400 mt-3 leading-relaxed">
            🔒 Verified Google Authentication. No password required.
          </p>
        </div>

        {/* Admin Login Toggle (Optional Collapsible) */}
        <div className="pt-2">
          {!showAdminLogin ? (
            <button
              onClick={() => setShowAdminLogin(true)}
              className="text-xs text-slate-500 hover:text-slate-300 transition flex items-center justify-center gap-1.5 mx-auto font-medium"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Portal Login</span>
            </button>
          ) : (
            <form onSubmit={handleAdminSubmit} className="space-y-4 pt-4 border-t border-slate-800/80 text-left animate-in fade-in duration-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4" /> Admin Credentials
                </span>
                <button
                  type="button"
                  onClick={() => setShowAdminLogin(false)}
                  className="text-xs text-slate-500 hover:text-slate-300"
                >
                  Close
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Admin Username</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="admin"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 pl-10 pr-10 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition"
              >
                {submitting ? 'Authenticating...' : 'Sign In as Admin'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;

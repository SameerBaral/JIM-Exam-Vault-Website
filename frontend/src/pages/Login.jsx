import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { GoogleLogin } from '@react-oauth/google';
import { AuthContext } from '../context/AuthContext';
import { BookOpen, GraduationCap, ShieldCheck, ArrowLeft } from 'lucide-react';

const Login = () => {
  const { googleLogin } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleGoogleSuccess = async (credentialResponse) => {
    if (!credentialResponse.credential) {
      toast.error('Google Sign In failed: No credential received');
      return;
    }
    try {
      const resData = await googleLogin(credentialResponse.credential);
      toast.success(`Welcome, ${resData.name || 'Student'}!`);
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
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-md glass-panel p-6 sm:p-8 rounded-3xl shadow-2xl relative z-10 border border-slate-700/60 text-center">
        <Link to="/" className="inline-flex p-3.5 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl shadow-xl shadow-blue-500/20 mb-4 group hover:scale-105 transition-transform">
          <BookOpen className="w-8 h-8 text-white" />
        </Link>
        <h2 className="text-2xl font-black text-white tracking-wide">JIM Exam Vault</h2>
        <p className="text-xs sm:text-sm text-slate-400 mt-1 mb-6">Student Resource & Paper Vault</p>

        {/* Primary Google Auth Section */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-inner">
          <div className="flex items-center justify-center gap-2 text-xs font-semibold text-blue-400 mb-4">
            <GraduationCap className="w-4 h-4 text-indigo-400" />
            <span>Quick & Safe Student Sign-In</span>
          </div>

          <div className="flex justify-center w-full overflow-hidden rounded-2xl mb-4">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              theme="filled_black"
              shape="pill"
              text="continue_with"
              width="100%"
            />
          </div>

          <div className="flex items-start justify-center gap-1.5 text-[11px] text-slate-400 mt-3 leading-relaxed text-left border-t border-slate-800/80 pt-3">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>Safe Google Sign-In. We never ask for your password or private data.</span>
          </div>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-blue-400 transition mt-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home Page</span>
        </Link>
      </div>
    </div>
  );
};

export default Login;

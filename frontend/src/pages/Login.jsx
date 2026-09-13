import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { GoogleLogin } from '@react-oauth/google';
import { AuthContext } from '../context/AuthContext';
import Logo from '../components/Logo';
import SEO from '../components/SEO';
import { GraduationCap, ArrowLeft } from 'lucide-react';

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
      <SEO
        title="Sign In | JIM Exam Vault - Jagran Institute of Management"
        description="Sign in to JIM Exam Vault to access Class Test Papers (CT-1 & CT-2) and AKTU Previous Year Question Papers."
        canonical="https://jim-exam-vault.vercel.app/login"
      />
      {/* Glow Effects */}

      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-md glass-panel p-6 sm:p-8 rounded-3xl shadow-2xl relative z-10 border border-slate-700/60 text-center flex flex-col items-center">
        <Link to="/" className="inline-flex mb-4 group">
          <Logo containerClassName="p-3 sm:p-3.5" className="w-8 h-8 sm:w-9 sm:h-9" />
        </Link>
        <h2 className="text-2xl font-black text-white tracking-wide">JIM Exam Vault</h2>
        <p className="text-xs sm:text-sm text-slate-400 mt-1 mb-6">Student Resource & Paper Vault</p>

        {/* Primary Google Auth Section */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-inner">
          <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-blue-400 mb-4">
            <GraduationCap className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>Sign In to Access PYQ, CT & Semester Papers</span>
          </div>

          <div className="flex justify-center w-full overflow-hidden rounded-2xl">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              theme="filled_black"
              shape="pill"
              text="continue_with"
              width="100%"
            />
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

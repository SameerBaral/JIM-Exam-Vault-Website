import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import ContactForm from '../components/ContactForm';
import {
  BookOpen,
  FolderTree,
  Eye,
  Download,
  Search,
  ShieldCheck,
  Smartphone,
  ArrowRight,
  UserPlus,
  LogIn,
  GraduationCap,
  Sparkles,
} from 'lucide-react';

const Landing = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-blue-500 selection:text-white relative overflow-x-clip">
      {/* Background Glow Orbs */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-b from-blue-600/15 via-indigo-600/10 to-transparent blur-3xl pointer-events-none"></div>
      <div className="absolute top-1/3 -left-48 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 -right-48 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Public Navbar */}
      <header className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur-xl border-b border-slate-800 px-4 sm:px-8 py-4 shadow-xl">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="p-2.5 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-base sm:text-xl text-white tracking-wide leading-none">JIM Exam Vault</h1>
                <span className="hidden sm:inline-block text-[10px] uppercase font-bold bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full border border-blue-500/30">
                  Jagran Institute of Management
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">Exam Papers & Resource Vault</p>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-4">
            {user ? (
              <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold rounded-2xl shadow-md transition transform active:scale-95"
              >
                <span>Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-700/80 rounded-2xl transition"
                >
                  <LogIn className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-400" />
                  <span>Log In</span>
                </Link>
                <Link
                  to="/register"
                  className="flex items-center gap-1.5 px-3.5 sm:px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold rounded-2xl shadow-md transition transform active:scale-95"
                >
                  <UserPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>Register</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-12 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/90 border border-slate-700/80 mb-6 text-xs sm:text-sm font-medium text-blue-400 shadow-xl backdrop-blur-md">
            <GraduationCap className="w-4 h-4 text-indigo-400" />
            <span>Official Student Resource Vault • Class Tests (CT) & Semester Exams</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight mb-6">
            Prepare Smartly For Exams With <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
              Previous CT Papers
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-400 leading-relaxed mb-8">
            Access previous years' CT question papers, subject-wise test archives, and semester papers.
            Organized folder-wise for seamless exam preparation.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl shadow-lg shadow-blue-600/20 flex items-center justify-center gap-3 transition-all transform hover:-translate-y-0.5 active:scale-95"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-4 bg-slate-900/90 hover:bg-slate-800 text-slate-200 hover:text-white font-semibold rounded-2xl border border-slate-700/80 flex items-center justify-center gap-2 transition"
            >
              <LogIn className="w-5 h-5 text-blue-400" />
              <span>Log In to View Papers</span>
            </Link>
          </div>
        </div>

        {/* Hero Image Showcase (Official Jagran Institute of Management Campus Image) */}
        <div className="relative max-w-5xl mx-auto">
          <div className="glass-panel p-2.5 sm:p-4 rounded-2xl sm:rounded-3xl border border-slate-700/60 shadow-2xl overflow-hidden relative group">
            <img
              src="https://www.collegebatch.com/static/clg-gallery/jagran-institute-of-management-kanpur-275465.webp"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/hero-campus.jpg';
              }}
              alt="Jagran Institute of Management Kanpur Campus"
              className="w-full h-[280px] sm:h-[480px] object-cover rounded-xl sm:rounded-2xl group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/30 to-transparent rounded-xl sm:rounded-2xl pointer-events-none"></div>

            {/* Overlay Campus Badge */}
            <div className="absolute bottom-3 left-3 right-3 sm:bottom-6 sm:left-6 sm:right-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 glass-panel p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-white/10">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="p-2 sm:p-3 bg-blue-600/30 rounded-xl border border-blue-500/40 text-blue-400 shrink-0">
                  <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-xs sm:text-lg leading-tight">Jagran Institute of Management, Kanpur</h3>
                  <p className="text-[11px] sm:text-xs text-slate-300">Department of Management & Computer Studies</p>
                </div>
              </div>

              <div className="flex items-center justify-around sm:justify-start gap-3 sm:gap-4 text-xs font-semibold text-slate-300 border-t sm:border-t-0 sm:border-l border-slate-700/80 pt-2.5 sm:pt-0 sm:pl-5">
                <div>
                  <span className="block text-blue-400 text-sm sm:text-base font-extrabold">All Semesters</span>
                  <span className="text-slate-400 text-[10px] sm:text-xs">Semesters</span>
                </div>
                <div className="h-6 sm:h-8 w-px bg-slate-700/80"></div>
                <div>
                  <span className="block text-indigo-400 text-sm sm:text-base font-extrabold">CT-1 & CT-2</span>
                  <span className="text-slate-400 text-[10px] sm:text-xs">Papers Included</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="border-y border-slate-800/80 bg-slate-900/40 py-8 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <span className="block text-2xl sm:text-4xl font-extrabold text-blue-400">100%</span>
            <span className="text-xs sm:text-sm text-slate-400">Free for Students</span>
          </div>
          <div>
            <span className="block text-2xl sm:text-4xl font-extrabold text-indigo-400">CT-1 & CT-2</span>
            <span className="text-xs sm:text-sm text-slate-400">Class Test Papers</span>
          </div>
          <div>
            <span className="block text-2xl sm:text-4xl font-extrabold text-purple-400">Instant</span>
            <span className="text-xs sm:text-sm text-slate-400">PDF Viewer & Download</span>
          </div>
          <div>
            <span className="block text-2xl sm:text-4xl font-extrabold text-emerald-400">Verified</span>
            <span className="text-xs sm:text-sm text-slate-400">Question Archives</span>
          </div>
        </div>
      </section>

      {/* Features & Benefits Grid */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-3">Why JIM Exam Vault?</h2>
          <p className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Everything You Need To Prepare For Class Tests
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Benefit 1 */}
          <div className="glass-card p-8 rounded-3xl border border-slate-800">
            <div className="p-3.5 bg-blue-600/10 text-blue-400 rounded-2xl w-fit mb-6 border border-blue-500/20">
              <FolderTree className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Folder-Wise Organization</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Papers organized neatly by semester and CT test series (e.g. 1st Semester &gt; CT-1 Papers &gt; Computer Fundamentals).
            </p>
          </div>

          {/* Benefit 2 */}
          <div className="glass-card p-8 rounded-3xl border border-slate-800">
            <div className="p-3.5 bg-indigo-600/10 text-indigo-400 rounded-2xl w-fit mb-6 border border-indigo-500/20">
              <Eye className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Instant PDF Preview & Zoom</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Read papers directly inside the app with built-in PDF viewer, Zoom In/Out controls without downloading.
            </p>
          </div>

          {/* Benefit 3 */}
          <div className="glass-card p-8 rounded-3xl border border-slate-800">
            <div className="p-3.5 bg-purple-600/10 text-purple-400 rounded-2xl w-fit mb-6 border border-purple-500/20">
              <Download className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">One-Click File Download</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Download question papers directly to your phone or laptop with original subject filenames for offline study.
            </p>
          </div>

          {/* Benefit 4 */}
          <div className="glass-card p-8 rounded-3xl border border-slate-800">
            <div className="p-3.5 bg-emerald-600/10 text-emerald-400 rounded-2xl w-fit mb-6 border border-emerald-500/20">
              <Search className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Global Smart Search</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Search any paper by subject name or keyword across all semesters with location badges showing exact paths.
            </p>
          </div>

          {/* Benefit 5 */}
          <div className="glass-card p-8 rounded-3xl border border-slate-800">
            <div className="p-3.5 bg-amber-600/10 text-amber-400 rounded-2xl w-fit mb-6 border border-amber-500/20">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Verified Content Uploads</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Only authorized admin moderators can upload and manage papers to ensure authentic exam questions.
            </p>
          </div>

          {/* Benefit 6 */}
          <div className="glass-card p-8 rounded-3xl border border-slate-800">
            <div className="p-3.5 bg-rose-600/10 text-rose-400 rounded-2xl w-fit mb-6 border border-rose-500/20">
              <Smartphone className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">100% Mobile Responsive</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Designed with glassmorphism UI that looks stunning and works smoothly on mobile devices and tablets.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full border-t border-slate-800/80">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-3">Simple Steps</h2>
          <p className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            How Students Can Access Papers
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass-card p-6 rounded-3xl relative">
            <span className="text-4xl font-black text-blue-500/30 mb-4 block">01</span>
            <h3 className="text-lg sm:text-xl font-bold text-white mb-2">Create an Account</h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">Register with your name, email, username and password in seconds.</p>
          </div>

          <div className="glass-card p-6 rounded-3xl relative">
            <span className="text-4xl font-black text-indigo-500/30 mb-4 block">02</span>
            <h3 className="text-lg sm:text-xl font-bold text-white mb-2">Browse Semesters & CT Folders</h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">Select your semester (e.g. MCA 1 Sem) and CT test folder (CT-1 or CT-2).</p>
          </div>

          <div className="glass-card p-6 rounded-3xl relative">
            <span className="text-4xl font-black text-purple-500/30 mb-4 block">03</span>
            <h3 className="text-lg sm:text-xl font-bold text-white mb-2">Preview & Download Papers</h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">Use built-in viewer with zoom to study or download PDFs for offline revision.</p>
          </div>
        </div>
      </section>

      {/* CTA Section (Register Now & Log In) */}
      <section className="py-16 px-4 border-t border-slate-800/80">
        <div className="max-w-5xl mx-auto glass-panel p-8 sm:p-12 rounded-3xl border border-slate-800 text-center relative overflow-hidden shadow-xl">
          <div className="relative z-10">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white mb-4">
              Ready to Score Top Marks in Your Next Exam?
            </h2>
            <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto mb-8">
              Join your fellow batchmates and start preparing with real past CT exam papers today.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/register"
                className="w-full sm:w-auto px-8 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-2xl border border-blue-500/40 shadow-md flex items-center justify-center gap-2 transition"
              >
                <span>Register Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto px-8 py-3.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white font-semibold rounded-2xl border border-slate-700/80 transition"
              >
                <span>Log In</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Student Contact Query Form - Placed at the VERY BOTTOM before Footer */}
      <section className="py-16 px-4 border-t border-slate-800/80">
        <ContactForm />
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-8 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-500" />
            <span className="font-semibold text-slate-300">JIM Exam Vault • Jagran Institute of Management Student Resource Vault</span>
          </div>
          <p>© 2026 JIM Exam Vault. All Rights Reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;

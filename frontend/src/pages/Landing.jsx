import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import ContactForm from '../components/ContactForm';
import Footer from '../components/Footer';
import {
  BookOpen,
  FolderTree,
  Eye,
  Download,
  Search,
  ShieldCheck,
  Smartphone,
  ArrowRight,
  LogIn,
  GraduationCap,
  Sparkles,
  History,
  Award,
  FileText,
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
      <header className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur-xl border-b border-slate-800 px-3 sm:px-8 py-3 sm:py-4 shadow-xl">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
          <Link to="/" className="flex items-center gap-2 sm:gap-3 group shrink-0">
            <div className="p-2 sm:p-2.5 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl sm:rounded-2xl shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <BookOpen className="w-4.5 h-4.5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h1 className="font-extrabold text-sm sm:text-xl text-white tracking-wide leading-none">JIM Exam Vault</h1>
                <span className="hidden md:inline-block text-[10px] uppercase font-bold bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full border border-blue-500/30">
                  Jagran Institute of Management
                </span>
              </div>
              <p className="hidden sm:block text-xs text-slate-400 mt-1 whitespace-nowrap">CT Papers & AKTU Question Vault</p>
            </div>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {user ? (
              <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold rounded-xl sm:rounded-2xl shadow-md transition transform active:scale-95 whitespace-nowrap"
              >
                <span>Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 px-3.5 sm:px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold rounded-xl sm:rounded-2xl shadow-md transition transform active:scale-95 whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-12 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-2 rounded-full bg-slate-900/90 border border-slate-700/80 mb-6 text-xs sm:text-sm font-medium text-blue-400 shadow-xl backdrop-blur-md">
            <GraduationCap className="w-4 h-4 text-indigo-400" />
            <span>Official Student Resource Vault • CT Papers & Last 5 Years AKTU Papers</span>
            <span className="bg-amber-500/20 text-amber-300 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-amber-500/30 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" /> AKTU 2019-2024
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.18] mb-6">
            Prepare Smartly For Exams With <br className="hidden sm:inline" />
            <span className="block mt-1 sm:mt-2 bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
              CT & Last 5 Years AKTU Papers
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-400 leading-relaxed mb-8">
            Access class test archives (CT-1 & CT-2) alongside official <strong className="text-slate-200 font-semibold underline decoration-amber-500/60 decoration-2 underline-offset-4">Last 5 Years AKTU Question Papers</strong>.
            Organized folder-wise for seamless exam preparation.
          </p>

          <div className="flex items-center justify-center">
            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold text-base rounded-2xl shadow-lg shadow-blue-600/30 flex items-center justify-center gap-3 transition-all transform hover:-translate-y-0.5 active:scale-95 cursor-pointer"
            >
              <span>Sign In with Google</span>
              <ArrowRight className="w-5 h-5" />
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
                  <p className="text-[11px] sm:text-xs text-slate-300">Department of Computer Applications (MCA)</p>
                </div>
              </div>

              <div className="flex items-center justify-around sm:justify-start gap-3 sm:gap-4 text-xs font-semibold text-slate-300 border-t sm:border-t-0 sm:border-l border-slate-700/80 pt-2.5 sm:pt-0 sm:pl-5">
                <div>
                  <span className="block text-blue-400 text-sm sm:text-base font-extrabold">All Semesters</span>
                  <span className="text-slate-400 text-[10px] sm:text-xs">Semesters</span>
                </div>
                <div className="h-6 sm:h-8 w-px bg-slate-700/80"></div>
                <div>
                  <span className="block text-amber-400 text-sm sm:text-base font-extrabold">CT-1, CT-2 & AKTU 5-Yr</span>
                  <span className="text-slate-400 text-[10px] sm:text-xs">Exams & Papers Archives</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AKTU Papers Feature Highlight Banner */}
        <div className="mt-12 max-w-5xl mx-auto">
          <div className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-blue-950/80 via-indigo-950/70 to-slate-900/90 border border-amber-500/40 shadow-2xl shadow-amber-500/10 overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-3 text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold uppercase tracking-wider">
                  <Award className="w-3.5 h-3.5 text-amber-400" /> High Demand Exam Resource
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                  Last 5 Years AKTU Question Papers Included! 📜
                </h2>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                  We have integrated complete <span className="text-amber-300 font-semibold">AKTU Previous Year Question Papers (2019 - 2024)</span> for all subjects & semesters. Easily analyze repeat questions, exam patterns, and university scoring trends before your exams.
                </p>
                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-300 pt-1">
                  <span className="flex items-center gap-1.5 text-emerald-400">
                    <ShieldCheck className="w-4 h-4" /> 2019 - 2024 End-Sem Papers
                  </span>
                  <span className="flex items-center gap-1.5 text-indigo-300">
                    <FolderTree className="w-4 h-4" /> Organized Subject-Wise
                  </span>
                  <span className="flex items-center gap-1.5 text-blue-300">
                    <Eye className="w-4 h-4" /> Direct PDF Preview & Download
                  </span>
                </div>
              </div>
              <div className="shrink-0 w-full md:w-auto">
                <Link
                  to="/login"
                  className="w-full md:w-auto px-6 py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-extrabold text-sm rounded-xl shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition transform active:scale-95 whitespace-nowrap"
                >
                  <FileText className="w-4 h-4" />
                  <span>Explore AKTU Papers</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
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
          <div className="relative">
            <span className="block text-2xl sm:text-4xl font-extrabold text-amber-400">Last 5 Years</span>
            <span className="text-xs sm:text-sm text-slate-300 font-medium">AKTU Question Papers</span>
          </div>
          <div>
            <span className="block text-xl sm:text-2xl lg:text-3xl font-extrabold text-indigo-400">CT-1 & CT-2</span>
            <span className="text-xs sm:text-sm text-slate-400">Class Test Papers Included</span>
          </div>
          <div>
            <span className="block text-2xl sm:text-4xl font-extrabold text-emerald-400">Verified</span>
            <span className="text-xs sm:text-sm text-slate-400">Question Archives</span>
          </div>
        </div>
      </section>

      {/* Features & Benefits Grid */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-sm sm:text-base font-bold text-blue-400 uppercase tracking-widest mb-3">Why JIM Exam Vault?</h2>
          <p className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Everything You Need For CT-1, CT-2 & AKTU Semester Exams
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Benefit 1 - AKTU Papers Highlight */}
          <div className="glass-card p-8 rounded-3xl border border-amber-500/30 relative overflow-hidden bg-gradient-to-b from-amber-500/5 to-transparent">
            <div className="p-3.5 bg-amber-600/10 text-amber-400 rounded-2xl w-fit mb-6 border border-amber-500/20">
              <History className="w-7 h-7" />
            </div>
            <div className="inline-block px-2.5 py-0.5 mb-2 rounded-md bg-amber-500/20 text-amber-300 text-[10px] font-bold uppercase tracking-wider border border-amber-500/30">
              Featured Vault
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Last 5 Years AKTU Papers</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Comprehensive collection of AKTU semester exam question papers (2019 - 2024) to help you analyze key topics and scoring patterns.
            </p>
          </div>

          {/* Benefit 2 */}
          <div className="glass-card p-8 rounded-3xl border border-slate-800">
            <div className="p-3.5 bg-blue-600/10 text-blue-400 rounded-2xl w-fit mb-6 border border-blue-500/20">
              <FolderTree className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Folder-Wise Organization</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Papers organized neatly by semester, CT test series, and AKTU semester archives (e.g. 1st Sem &gt; AKTU Papers &gt; Programming in C).
            </p>
          </div>

          {/* Benefit 3 */}
          <div className="glass-card p-8 rounded-3xl border border-slate-800">
            <div className="p-3.5 bg-indigo-600/10 text-indigo-400 rounded-2xl w-fit mb-6 border border-indigo-500/20">
              <Eye className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Instant PDF Preview & Zoom</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Read papers directly inside the app with built-in PDF viewer, Zoom In/Out controls without downloading.
            </p>
          </div>

          {/* Benefit 4 */}
          <div className="glass-card p-8 rounded-3xl border border-slate-800">
            <div className="p-3.5 bg-purple-600/10 text-purple-400 rounded-2xl w-fit mb-6 border border-purple-500/20">
              <Download className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">One-Click File Download</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Download question papers directly to your phone or laptop with original subject filenames for offline study.
            </p>
          </div>

          {/* Benefit 5 */}
          <div className="glass-card p-8 rounded-3xl border border-slate-800">
            <div className="p-3.5 bg-emerald-600/10 text-emerald-400 rounded-2xl w-fit mb-6 border border-emerald-500/20">
              <Search className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Global Smart Search</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Search any paper by subject name, AKTU code, or keyword across all semesters with location badges showing exact paths.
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
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-sm sm:text-base font-bold text-indigo-400 uppercase tracking-widest mb-3">Simple Steps</h2>
          <p className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
            How Students Can Access Papers
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass-card p-6 rounded-3xl relative">
            <span className="text-4xl font-black text-blue-500/30 mb-4 block">01</span>
            <h3 className="text-lg sm:text-xl font-bold text-white mb-2">Instant Google Sign-In</h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Click "Continue with Google" for instant 1-click access with your account. No password needed.
            </p>
          </div>

          <div className="glass-card p-6 rounded-3xl relative border border-amber-500/20">
            <span className="text-4xl font-black text-amber-500/30 mb-4 block">02</span>
            <h3 className="text-lg sm:text-xl font-bold text-white mb-2">Browse Semesters & Folders</h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Select your semester and explore folders for CT-1, CT-2 & <strong className="text-amber-300">Last 5 Years AKTU Semester Papers</strong>.
            </p>
          </div>

          <div className="glass-card p-6 rounded-3xl relative">
            <span className="text-4xl font-black text-purple-500/30 mb-4 block">03</span>
            <h3 className="text-lg sm:text-xl font-bold text-white mb-2">Preview & Download Papers</h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Read papers directly with built-in viewer, or 1-click download original PDFs for offline revision.
            </p>
          </div>
        </div>
      </section>

      {/* Student Contact Query Form - Placed at the VERY BOTTOM before Footer */}
      <section className="py-16 px-4 border-t border-slate-800/80">
        <ContactForm />
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Landing;

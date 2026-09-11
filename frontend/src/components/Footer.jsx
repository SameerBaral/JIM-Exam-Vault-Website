import { Link } from 'react-router-dom';
import { BookOpen, GraduationCap, HelpCircle, ShieldCheck, FileText, MapPin } from 'lucide-react';

const Footer = ({ onOpenQueryModal }) => {
  return (
    <footer className="mt-auto border-t border-slate-800/90 bg-slate-950/95 backdrop-blur-xl pt-12 sm:pt-16 pb-10 sm:pb-12 px-5 sm:px-8 lg:px-12 text-slate-300 relative overflow-hidden">
      {/* Subtle Background Glow Orbs */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-32 bg-gradient-to-r from-blue-600/10 via-indigo-600/10 to-purple-600/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12 mb-10 pb-10 border-b border-slate-800/80">
          {/* Brand Column */}
          <div className="md:col-span-2 space-y-4">
            <Link to="/dashboard" className="flex items-center gap-3 group w-fit">
              <div className="p-2.5 sm:p-3 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl shadow-xl shadow-blue-500/20 group-hover:scale-105 transition-transform">
                <BookOpen className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
              </div>
              <div>
                <h3 className="font-extrabold text-lg sm:text-2xl text-white tracking-wide leading-none">
                  JIM Exam Vault
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-1 font-medium">
                  Jagran Student Resource Vault
                </p>
              </div>
            </Link>

            <p className="text-xs sm:text-sm md:text-base text-slate-400 leading-relaxed max-w-lg">
              Official student question paper archives for Jagran Institute of Management, Kanpur. Access class test papers (CT-1 & CT-2) and semester question resources organized folder-wise for seamless exam preparation.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-2 text-xs sm:text-sm font-semibold">
              <span className="flex items-center gap-1.5 bg-slate-900 border border-slate-700/80 px-3 py-1.5 rounded-full text-blue-400">
                <GraduationCap className="w-4 h-4 shrink-0" /> Kanpur Campus
              </span>
              <span className="flex items-center gap-1.5 bg-slate-900 border border-slate-700/80 px-3 py-1.5 rounded-full text-emerald-400">
                <ShieldCheck className="w-4 h-4 shrink-0" /> Verified Question Archives
              </span>
            </div>
          </div>

          {/* Quick Navigation Column */}
          <div className="space-y-4">
            <h4 className="font-bold text-slate-100 text-xs sm:text-sm uppercase tracking-wider border-b border-slate-800 pb-2">
              Quick Navigation
            </h4>
            <ul className="space-y-3 text-xs sm:text-sm font-medium">
              <li>
                <Link
                  to="/dashboard"
                  className="group flex items-center gap-2 text-slate-300 hover:text-blue-400 transition-colors duration-200 w-fit"
                >
                  <FileText className="w-4 h-4 text-blue-400 shrink-0 group-hover:scale-110 transition-transform duration-200" />
                  <span>Exam Papers Library</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard?mode=saved"
                  className="group flex items-center gap-2 text-slate-300 hover:text-amber-400 transition-colors duration-200 w-fit"
                >
                  <BookOpen className="w-4 h-4 text-amber-400 shrink-0 group-hover:scale-110 transition-transform duration-200" />
                  <span>Saved Bookmarks</span>
                </Link>
              </li>
              {onOpenQueryModal && (
                <li>
                  <button
                    onClick={onOpenQueryModal}
                    className="group flex items-center gap-2 text-slate-300 hover:text-blue-300 transition-colors duration-200 w-fit text-left cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4 text-blue-400 shrink-0 group-hover:scale-110 transition-transform duration-200" />
                    <span>Ask Query / Request Paper</span>
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Institute Location Column */}
          <div className="space-y-4">
            <h4 className="font-bold text-slate-100 text-xs sm:text-sm uppercase tracking-wider border-b border-slate-800 pb-2">
              Institute Info
            </h4>
            <div className="space-y-2.5 text-xs sm:text-sm text-slate-400 leading-relaxed">
              <p className="font-bold text-slate-200 text-sm sm:text-base">
                Jagran Institute of Management
              </p>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span>620, W-Block, Saket Nagar, Kanpur, Uttar Pradesh 208014</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Line */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-slate-400 text-center sm:text-left pt-2 font-medium">
          <p>© {new Date().getFullYear()} JIM Exam Vault • Jagran Institute of Management. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

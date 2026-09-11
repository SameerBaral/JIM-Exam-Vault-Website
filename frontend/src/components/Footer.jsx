import { Link } from 'react-router-dom';
import { BookOpen, GraduationCap, Heart, HelpCircle, ShieldCheck, Mail, FileText } from 'lucide-react';

const Footer = ({ onOpenQueryModal }) => {
  return (
    <footer className="mt-auto border-t border-slate-800 bg-slate-950/90 backdrop-blur-md pt-10 pb-8 px-4 sm:px-6 lg:px-8 text-slate-400 text-xs relative overflow-hidden">
      {/* Background Accent Glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-96 h-24 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 pb-8 border-b border-slate-800/80">
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-3">
            <Link to="/dashboard" className="flex items-center gap-2.5 group w-fit">
              <div className="p-2 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-white tracking-wide leading-none">JIM Exam Vault</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Jagran Student Resource Vault</p>
              </div>
            </Link>

            <p className="text-slate-400 leading-relaxed max-w-md text-xs">
              Official student question paper archives for Jagran Institute of Management, Kanpur. Access class test papers (CT-1 & CT-2) and semester question resources organized folder-wise for seamless exam preparation.
            </p>

            <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-300 pt-1">
              <span className="flex items-center gap-1 bg-slate-900 border border-slate-700/80 px-2.5 py-1 rounded-full text-blue-400">
                <GraduationCap className="w-3.5 h-3.5" /> Kanpur Campus
              </span>
              <span className="flex items-center gap-1 bg-slate-900 border border-slate-700/80 px-2.5 py-1 rounded-full text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" /> Verified Archives
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-200 text-xs uppercase tracking-wider">Quick Navigation</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/dashboard" className="hover:text-blue-400 transition flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-blue-400" />
                  <span>Exam Papers Library</span>
                </Link>
              </li>
              <li>
                <Link to="/dashboard?mode=saved" className="hover:text-amber-400 transition flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                  <span>Saved Bookmarks</span>
                </Link>
              </li>
              {onOpenQueryModal && (
                <li>
                  <button
                    onClick={onOpenQueryModal}
                    className="hover:text-blue-300 transition flex items-center gap-1.5 text-left"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-blue-400" />
                    <span>Ask Query / Request Paper</span>
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* College Info & Support */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-200 text-xs uppercase tracking-wider">Institute Info</h4>
            <div className="space-y-2 leading-relaxed text-slate-400">
              <p className="font-semibold text-slate-300">Jagran Institute of Management</p>
              <p>620, W-Block, Saket Nagar, Kanpur, Uttar Pradesh 208014</p>
              <div className="pt-1 flex items-center gap-2 text-slate-300 font-mono">
                <Mail className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span>jimkanpur@jagran.org</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom copyright line */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
          <p>© {new Date().getFullYear()} JIM Exam Vault. All Rights Reserved.</p>
          <div className="flex items-center gap-1">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
            <span>for Jagran Students</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

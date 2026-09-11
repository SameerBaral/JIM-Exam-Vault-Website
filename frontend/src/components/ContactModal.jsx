import { X } from 'lucide-react';
import ContactForm from './ContactForm';

const ContactModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl my-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 text-slate-400 hover:text-white p-2 rounded-full bg-slate-900/80 border border-slate-700/80 hover:bg-slate-800 transition"
          title="Close Modal"
        >
          <X className="w-5 h-5" />
        </button>
        <ContactForm onClose={onClose} />
      </div>
    </div>
  );
};

export default ContactModal;

import React from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShieldCheck } from 'lucide-react';
import { TERMS } from '../legal/content';

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/** Mostra os Termos de Uso (mesmo texto da página /termos) durante o cadastro e o login. */
export const TermsModal: React.FC<TermsModalProps> = ({ isOpen, onClose }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="bg-white w-full max-w-2xl max-h-[80vh] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="p-6 border-b border-zinc-100 flex items-center justify-between bg-zinc-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center">
                  <ShieldCheck className="text-white w-6 h-6" />
                </div>
                <h2 className="text-xl font-black text-zinc-900">{TERMS.title}</h2>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-zinc-200 rounded-full transition-colors" aria-label="Fechar">
                <X className="w-6 h-6 text-zinc-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-6 text-zinc-600 leading-relaxed text-sm">
              <p>{TERMS.intro}</p>
              {TERMS.sections.map((section) => (
                <section key={section.title} className="space-y-2">
                  <h3 className="font-bold text-base text-zinc-900">{section.title}</h3>
                  {section.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
                </section>
              ))}
              <p>
                Leia também a{' '}
                <Link to="/privacidade" target="_blank" className="font-bold text-zinc-900 underline">Política de Privacidade</Link>{' '}e a{' '}
                <Link to="/cookies" target="_blank" className="font-bold text-zinc-900 underline">Política de Cookies</Link>.
              </p>
            </div>

            <div className="p-6 border-t border-zinc-100 bg-zinc-50 flex justify-end">
              <button onClick={onClose} className="px-8 py-3 bg-zinc-900 text-white rounded-xl font-bold hover:bg-zinc-800 transition-all">
                Fechar
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

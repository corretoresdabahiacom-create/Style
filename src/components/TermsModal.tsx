import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShieldCheck, Scale, Database, Zap, UserCheck, Cpu, Lock, MapPin } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TermsModal: React.FC<TermsModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();

  const sections = [
    { id: 1, icon: Scale, title: 'terms.section1.title', desc: 'terms.section1.desc' },
    { id: 2, icon: Database, title: 'terms.section2.title', desc: 'terms.section2.desc' },
    { id: 3, icon: Zap, title: 'terms.section3.title', desc: 'terms.section3.desc' },
    { id: 4, icon: UserCheck, title: 'terms.section4.title', desc: 'terms.section4.desc' },
    { id: 5, icon: Cpu, title: 'terms.section5.title', desc: 'terms.section5.desc' },
    { id: 6, icon: Lock, title: 'terms.section6.title', desc: 'terms.section6.desc' },
    { id: 7, icon: MapPin, title: 'terms.section7.title', desc: 'terms.section7.desc' },
  ];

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
                <div>
                  <h2 className="text-xl font-black text-zinc-900">{t('terms.title')}</h2>
                  <p className="text-xs text-zinc-500 font-bold uppercase tracking-wider">{t('terms.lastUpdate')}</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-zinc-200 rounded-full transition-colors"
              >
                <X className="w-6 h-6 text-zinc-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-8 text-zinc-600 leading-relaxed">
              {sections.map((section) => (
                <section key={section.id} className="space-y-4">
                  <div className="flex items-center gap-2 text-zinc-900">
                    <section.icon className="w-5 h-5" />
                    <h3 className="font-bold text-lg">{t(section.title)}</h3>
                  </div>
                  <p>
                    {t(section.desc)}
                  </p>
                </section>
              ))}
            </div>

            <div className="p-6 border-t border-zinc-100 bg-zinc-50 flex justify-end">
              <button
                onClick={onClose}
                className="px-8 py-3 bg-zinc-900 text-white rounded-xl font-bold hover:bg-zinc-800 transition-all"
              >
                {t('terms.button')}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

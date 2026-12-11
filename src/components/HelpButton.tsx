import React, { useState } from 'react';
import { HelpCircle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';

interface HelpButtonProps {
  contentKey: string;
}

export const HelpButton: React.FC<HelpButtonProps> = ({ contentKey }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useLanguage();

  return (
    <div className="relative inline-block">
      <button
        onClick={() => setIsOpen(true)}
        className="p-2 text-zinc-400 hover:text-emerald-500 transition-colors rounded-full hover:bg-emerald-500/10"
        title={t('help.title')}
      >
        <HelpCircle className="w-5 h-5" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white dark:bg-zinc-900 rounded-[2rem] p-8 shadow-2xl z-[101] border border-zinc-200 dark:border-white/10"
            >
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center">
                    <HelpCircle className="w-6 h-6 text-emerald-500" />
                  </div>
                  <h3 className="text-2xl font-black text-zinc-900 dark:text-white tracking-tight">
                    {t('help.title')}
                  </h3>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-zinc-100 dark:hover:bg-white/10 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-zinc-500" />
                </button>
              </div>
              
              <p className="text-zinc-600 dark:text-zinc-400 text-lg leading-relaxed font-medium">
                {t(contentKey)}
              </p>

              <button
                onClick={() => setIsOpen(false)}
                className="w-full mt-8 py-4 bg-emerald-500 text-white rounded-2xl font-black text-lg hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20"
              >
                {t('terms.button')}
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

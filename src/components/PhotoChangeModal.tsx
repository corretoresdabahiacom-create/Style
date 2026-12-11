import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Image as ImageIcon, X, AlertCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface PhotoChangeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onKeep: () => void;
  onNew: () => void;
}

export const PhotoChangeModal: React.FC<PhotoChangeModalProps> = ({ isOpen, onClose, onKeep, onNew }) => {
  const { t } = useLanguage();

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col border border-zinc-200 dark:border-zinc-800 transition-colors"
          >
            <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-zinc-50 dark:bg-zinc-900/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-zinc-900 dark:bg-white rounded-xl flex items-center justify-center transition-colors">
                  <AlertCircle className="text-white dark:text-zinc-900 w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-zinc-900 dark:text-white transition-colors">{t('photoChange.title')}</h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider transition-colors">{t('photoChange.subtitle')}</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-full transition-colors"
              >
                <X className="w-6 h-6 text-zinc-500 dark:text-zinc-400" />
              </button>
            </div>

            <div className="p-8 space-y-6">
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed transition-colors">
                {t('photoChange.description')}
              </p>

              <div className="grid grid-cols-1 gap-3">
                <button
                  onClick={onKeep}
                  className="flex items-center gap-4 p-4 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl hover:border-zinc-900 dark:hover:border-white transition-all group"
                >
                  <div className="w-12 h-12 bg-white dark:bg-zinc-900 rounded-xl flex items-center justify-center border border-zinc-200 dark:border-zinc-700 group-hover:scale-110 transition-transform">
                    <ImageIcon className="w-6 h-6 text-zinc-900 dark:text-white" />
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-zinc-900 dark:text-white transition-colors">{t('photoChange.keep.title')}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 transition-colors">{t('photoChange.keep.desc')}</p>
                  </div>
                </button>

                <button
                  onClick={onNew}
                  className="flex items-center gap-4 p-4 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl hover:border-zinc-900 dark:hover:border-white transition-all group"
                >
                  <div className="w-12 h-12 bg-zinc-900 dark:bg-white rounded-xl flex items-center justify-center border border-zinc-900 dark:border-white group-hover:scale-110 transition-transform">
                    <Camera className="w-6 h-6 text-white dark:text-zinc-900" />
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-zinc-900 dark:text-white transition-colors">{t('photoChange.new.title')}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 transition-colors">{t('photoChange.new.desc')}</p>
                  </div>
                </button>
              </div>
            </div>

            <div className="p-6 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 flex justify-end transition-colors">
              <button
                onClick={onClose}
                className="px-6 py-2 text-zinc-500 dark:text-zinc-400 font-bold hover:text-zinc-900 dark:hover:text-white transition-colors"
              >
                {t('common.cancel')}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

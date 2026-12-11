import React, { useState } from 'react';
import { Share2, Check, Instagram, MessageCircle, Copy, Download } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { motion, AnimatePresence } from 'motion/react';

interface ShareButtonProps {
  imageUrl: string;
  title?: string;
}

export const ShareButton = ({ imageUrl, title }: ShareButtonProps) => {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = (platform: string) => {
    const text = `Confira meu novo estilo no Style AI! 🚀 ${window.location.origin}`;
    const url = window.location.origin;

    switch (platform) {
      case 'whatsapp':
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
        break;
      case 'instagram':
        // Instagram doesn't have a direct share URL for stories from web, 
        // but we can suggest saving the image
        alert(t('viral.share.instagram.desc') || 'Salve a imagem e compartilhe nos seus Stories marcando @StyleAI!');
        break;
      case 'facebook':
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
        break;
    }
  };

  const handleDownload = async () => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `style-ai-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading image:', error);
    }
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-6 py-3 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all shadow-xl shadow-zinc-200 dark:shadow-none"
      >
        <Share2 className="w-4 h-4" />
        {t('viral.share.title')}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              className="absolute bottom-full mb-4 right-0 z-50 w-64 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-4 space-y-2"
            >
              <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 px-2 mb-2">
                {t('viral.share.options') || 'Opções de Partilha'}
              </p>
              
              <button 
                onClick={() => handleShare('whatsapp')}
                className="w-full flex items-center gap-3 p-3 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-2xl transition-colors text-zinc-900 dark:text-white font-bold text-sm"
              >
                <div className="w-8 h-8 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <MessageCircle className="w-4 h-4" />
                </div>
                {t('viral.share.whatsapp')}
              </button>

              <button 
                onClick={() => handleShare('instagram')}
                className="w-full flex items-center gap-3 p-3 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-2xl transition-colors text-zinc-900 dark:text-white font-bold text-sm"
              >
                <div className="w-8 h-8 bg-pink-100 dark:bg-pink-900/30 rounded-xl flex items-center justify-center text-pink-600 dark:text-pink-400">
                  <Instagram className="w-4 h-4" />
                </div>
                {t('viral.share.instagram')}
              </button>

              <button 
                onClick={handleDownload}
                className="w-full flex items-center gap-3 p-3 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-2xl transition-colors text-zinc-900 dark:text-white font-bold text-sm"
              >
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400">
                  <Download className="w-4 h-4" />
                </div>
                {t('viral.share.save')}
              </button>

              <button 
                onClick={handleCopy}
                className="w-full flex items-center gap-3 p-3 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-2xl transition-colors text-zinc-900 dark:text-white font-bold text-sm"
              >
                <div className="w-8 h-8 bg-zinc-100 dark:bg-zinc-800 rounded-xl flex items-center justify-center text-zinc-600 dark:text-zinc-400">
                  {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                </div>
                {copied ? t('viral.share.success') : t('viral.share.copy')}
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

import React, { useState, useRef } from 'react';
import { Download, Share2, Award, Star, X, Facebook, Mail, Send, Copy, Instagram, Pin, Scissors, Check, Sparkles, Globe } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

interface Props {
  images: string[];
  originalImage?: string | null;
  type?: 'haircut' | 'outfit' | 'nexus' | 'grooming' | 'art-direction';
}

export const ResultGallery = ({ images, originalImage, type = 'outfit' }: Props) => {
  const { t } = useLanguage();
  const { user, profile, claimShareBonus } = useAuth();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showBeforeAfter, setShowBeforeAfter] = useState<number | null>(null);
  const [showBonusToast, setShowBonusToast] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleShareBonus = async () => {
    const success = await claimShareBonus();
    if (success) {
      setShowBonusToast(true);
      setTimeout(() => setShowBonusToast(false), 3000);
    }
  };

  const handleShareToFeed = async (img: string) => {
    if (!user) {
      alert(t('viral.feed.share.anon'));
      return;
    }

    setIsSharing(true);
    try {
      const postsRef = collection(db, 'posts');
      await addDoc(postsRef, {
        userId: user.uid,
        userName: user.displayName || profile?.displayName || 'User',
        userPhoto: user.photoURL || '',
        imageUrl: img,
        type: type,
        likes: 0,
        votes: 0,
        createdAt: serverTimestamp(),
      });

      await handleShareBonus();
      alert(t('viral.feed.shared'));
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'posts');
      alert(t('viral.feed.share.error'));
    } finally {
      setIsSharing(false);
    }
  };

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const y1 = useTransform(scrollYProgress, [0, 1], [0, -50]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, 50]);
  const y3 = useTransform(scrollYProgress, [0, 1], [0, -30]);

  const handleDownload = async (url: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `style-ai-result-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error('Download failed:', err);
    }
  };

  const handleShareClick = (img: string) => {
    setSelectedImage(img);
    setShowShareModal(true);
  };

  const shareToWhatsApp = (imgUrl?: string) => {
    const target = imgUrl || selectedImage;
    if (!target) return;
    const text = `Confira meu novo estilo gerado por IA! ${target}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    handleShareBonus();
  };

  const shareToFacebook = (imgUrl?: string) => {
    const target = imgUrl || selectedImage;
    if (!target) return;
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(target)}`, '_blank');
    handleShareBonus();
  };

  const shareToPinterest = (imgUrl?: string) => {
    const target = imgUrl || selectedImage;
    if (!target) return;
    const description = t('viral.share.title');
    window.open(`https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(window.location.href)}&media=${encodeURIComponent(target)}&description=${encodeURIComponent(description)}`, '_blank');
    handleShareBonus();
  };

  const shareToEmail = (imgUrl?: string) => {
    const target = imgUrl || selectedImage;
    if (!target) return;
    const subject = t('viral.share.title');
    const body = `Confira meu novo estilo gerado por IA: ${target}`;
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    handleShareBonus();
  };

  const shareToInstagram = (imgUrl?: string) => {
    const target = imgUrl || selectedImage;
    if (!target) return;
    // Instagram doesn't have a direct web sharer for images, so we copy link and notify
    copyLink(target);
    alert(t('viral.share.instagram.notice') || 'Link copiado! Abra o Instagram para compartilhar.');
    handleShareBonus();
  };

  const [copied, setCopied] = useState(false);

  const copyLink = (imgUrl?: string) => {
    const target = imgUrl || selectedImage;
    if (!target) return;
    navigator.clipboard.writeText(target);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getYOffset = (index: number) => {
    if (index % 3 === 0) return y1;
    if (index % 3 === 1) return y2;
    return y3;
  };

  return (
    <div className="space-y-12" ref={containerRef}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
        {images.map((img, i) => (
          <motion.div 
            key={i} 
            style={{ y: getYOffset(i) }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="group relative rounded-[2.5rem] overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl"
          >
            <div className="overflow-hidden aspect-square relative group/img">
              <motion.img 
                src={showBeforeAfter === i && originalImage ? originalImage : img} 
                alt={`Result ${i + 1}`} 
                loading="lazy"
                style={{ scale: 1.15, y: useTransform(scrollYProgress, [0, 1], [15, -15]) }}
                className="w-full h-full object-cover transition-all duration-500" 
                referrerPolicy="no-referrer" 
              />
              
              {/* Before/After Toggle */}
              {originalImage && (
                <button 
                  onMouseDown={() => setShowBeforeAfter(i)}
                  onMouseUp={() => setShowBeforeAfter(null)}
                  onMouseLeave={() => setShowBeforeAfter(null)}
                  onTouchStart={() => setShowBeforeAfter(i)}
                  onTouchEnd={() => setShowBeforeAfter(null)}
                  className="absolute bottom-4 left-4 z-20 px-4 py-2 bg-black/60 backdrop-blur-md border border-white/20 rounded-full text-[10px] font-black uppercase tracking-widest text-white hover:bg-black/80 transition-all active:scale-95"
                >
                  {showBeforeAfter === i ? t('gallery.after') || 'Depois' : t('gallery.before') || 'Antes'}
                </button>
              )}
            </div>
            
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-8 gap-6">
              <div className="space-y-2">
                <h4 className="text-white font-black text-xl flex items-center gap-2">
                  <Award className="w-5 h-5 text-emerald-400" />
                  {t('viral.score.title')}
                </h4>
                <p className="text-zinc-400 text-xs leading-relaxed">
                  {t('viral.score.desc')}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button 
                  onClick={() => handleDownload(img)}
                  className="p-3 bg-white text-zinc-900 rounded-xl hover:bg-zinc-100 flex items-center justify-center transition-colors"
                  title={t('gallery.save')}
                >
                  <Download className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => handleShareToFeed(img)}
                  disabled={isSharing}
                  className="p-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 flex items-center justify-center transition-colors disabled:opacity-50"
                  title={t('viral.feed.share.button')}
                >
                  <Globe className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => shareToFacebook(img)}
                  className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 flex items-center justify-center transition-colors"
                  title="Facebook"
                >
                  <Facebook className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => shareToInstagram(img)}
                  className="p-3 bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600 text-white rounded-xl hover:opacity-90 flex items-center justify-center transition-colors"
                  title="Instagram"
                >
                  <Instagram className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => handleShareClick(img)}
                  className="flex-1 py-3 bg-zinc-800 text-white rounded-xl hover:bg-zinc-700 flex items-center justify-center gap-2 text-xs font-black transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  {t('viral.share.social')}
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Share Modal */}
      <AnimatePresence>
        {showShareModal && selectedImage && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-zinc-900 rounded-[2.5rem] w-full max-w-md overflow-hidden shadow-2xl border border-zinc-200 dark:border-zinc-800"
            >
              <div className="p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-black text-zinc-900 dark:text-white">{t('viral.share.title')}</h3>
                  <button 
                    onClick={() => setShowShareModal(false)}
                    className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="aspect-square rounded-2xl overflow-hidden border border-zinc-100 dark:border-zinc-800">
                  <img 
                    src={selectedImage} 
                    alt="Share Preview" 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-7 gap-4">
                  <button onClick={() => handleShareToFeed(selectedImage)} disabled={isSharing} className="flex flex-col items-center gap-2 group">
                    <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Globe className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-tighter">{t('viral.feed.share.button')}</span>
                  </button>

                  <button onClick={() => shareToWhatsApp()} className="flex flex-col items-center gap-2 group">
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Send className="w-6 h-6 rotate-[-45deg]" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-tighter">WhatsApp</span>
                  </button>

                  <button onClick={() => shareToFacebook()} className="flex flex-col items-center gap-2 group">
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Facebook className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-tighter">Facebook</span>
                  </button>

                  <button onClick={() => shareToInstagram()} className="flex flex-col items-center gap-2 group">
                    <div className="w-12 h-12 bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Instagram className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-tighter">Instagram</span>
                  </button>

                  <button onClick={() => shareToPinterest()} className="flex flex-col items-center gap-2 group">
                    <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Pin className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-tighter">Pinterest</span>
                  </button>

                  <button onClick={() => shareToEmail()} className="flex flex-col items-center gap-2 group">
                    <div className="w-12 h-12 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Mail className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-tighter">E-mail</span>
                  </button>

                  <button onClick={() => copyLink()} className="flex flex-col items-center gap-2 group">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-all ${copied ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400'}`}>
                      {copied ? <Check className="w-6 h-6" /> : <Copy className="w-6 h-6" />}
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-tighter">
                      {copied ? t('common.copied') || 'Copiado!' : t('viral.share.copy')}
                    </span>
                  </button>
                </div>

                <button 
                  onClick={() => handleDownload(selectedImage)}
                  className="w-full py-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                >
                  <Download className="w-5 h-5" />
                  {t('viral.share.save')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Bonus Toast */}
      <AnimatePresence>
        {showBonusToast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[200] px-6 py-4 bg-emerald-500 text-white rounded-2xl shadow-2xl flex items-center gap-3 font-black"
          >
            <Sparkles className="w-6 h-6 animate-pulse" />
            <span>+1 Crédito de Compartilhamento!</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

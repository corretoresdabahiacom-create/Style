import React, { useState } from 'react';
import { UploadPhoto } from '../components/UploadPhoto';
import { analyzeGrooming, generateGroomedImage } from '../services/gemini';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { User, Sparkles, CreditCard, AlertCircle, Info, Smile, Eye, Scissors, Droplets, ShieldCheck, Share2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Link } from 'react-router-dom';
import { AdBanner } from '../components/AdBanner';
import { motion, AnimatePresence } from 'motion/react';
import { StyleScore } from '../components/StyleScore';
import { ShareButton } from '../components/ShareButton';
import { HelpButton } from '../components/HelpButton';

interface GroomingTips {
  skin: string;
  beard?: string;
  eyebrows: string;
  oral: string;
  bust: string;
}

interface GroomingAnalysis {
  faceShape: string;
  bustAnalysis: string;
  tips: GroomingTips;
  styleScore: number;
}

export const GroomingPage = () => {
  const { profile, useCredit } = useAuth();
  const totalCreditsVal = profile ? (profile.dailyCredits || 0) + (profile.inviteCredits || 0) + (profile.shareCredits || 0) + (profile.credits || 0) : 0;
  const { t, language } = useLanguage();
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [groomedImage, setGroomedImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<GroomingAnalysis | null>(null);
  const [isCreditAnimating, setIsCreditAnimating] = useState(false);

  const [options, setOptions] = useState({
    gender: 'masculino',
    style: 'natural'
  });

  const getResetDate = (dateStr?: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    date.setDate(date.getDate() + 30);
    return date.toLocaleDateString();
  };

  const handleGenerate = async () => {
    if (!image) {
      alert(t('common.error.noImage'));
      return;
    }

    if (!profile) {
      alert(t('common.error.noLogin'));
      return;
    }

    const totalCredits = profile ? (profile.dailyCredits || 0) + (profile.inviteCredits || 0) + (profile.shareCredits || 0) + (profile.credits || 0) : 0;

    if (totalCredits <= 0 && !profile.isUnlimited) {
      alert(t('common.error.noCredits'));
      return;
    }

    setLoading(true);
    setIsCreditAnimating(true);
    setTimeout(() => setIsCreditAnimating(false), 1000);

    try {
      const success = await useCredit();
      if (!success) {
        alert(t('common.error.credits'));
        setLoading(false);
        return;
      }

      // Run analysis and image generation in parallel
      const [analysisData, groomedImg] = await Promise.all([
        analyzeGrooming(image, options.gender, language),
        generateGroomedImage(image, options)
      ]);

      setAnalysis(analysisData);
      setGroomedImage(groomedImg);

      if (auth.currentUser) {
        const path = 'generations';
        try {
          await addDoc(collection(db, path), {
            userId: auth.currentUser.uid,
            type: 'grooming',
            options,
            createdAt: serverTimestamp()
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      }
    } catch (error) {
      console.error(error);
      alert(t('common.error.generate'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-zinc-900 dark:bg-white rounded-2xl flex items-center justify-center transition-colors">
          <User className="text-white dark:text-zinc-900 w-6 h-6" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-white transition-colors">{t('grooming.title')}</h1>
            <HelpButton contentKey="help.grooming.desc" />
          </div>
          <p className="text-zinc-600 dark:text-zinc-400 transition-colors">{t('grooming.subtitle')}</p>
        </div>
      </div>

      <AdBanner placement="grooming" />

      {loading && (
        <div className="my-8">
          <AdBanner placement="generation" />
        </div>
      )}

      {profile && (
        <motion.div 
          animate={isCreditAnimating ? { scale: [1, 1.1, 1], backgroundColor: ['#f4f4f5', '#18181b', '#f4f4f5'] } : {}}
          className="flex items-center justify-between bg-zinc-50 dark:bg-zinc-900 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 transition-colors"
        >
          <div className="flex items-center gap-4">
            <motion.div 
              animate={isCreditAnimating ? { rotate: 360, color: '#ffffff' } : {}}
              className="w-10 h-10 bg-white dark:bg-zinc-800 rounded-xl flex items-center justify-center border border-zinc-200 dark:border-zinc-700 shadow-sm transition-colors"
            >
              <CreditCard className={`w-5 h-5 transition-colors ${isCreditAnimating ? "text-white" : "text-zinc-900 dark:text-white"}`} />
            </motion.div>
            <div>
              <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">{t('outfit.credits.available')}</p>
              <p className={`text-xl font-black transition-colors ${isCreditAnimating ? "text-white" : "text-zinc-900 dark:text-white"}`}>
                {profile.isUnlimited ? t('outfit.credits.unlimited') : totalCreditsVal}
              </p>
            </div>
          </div>
          {!profile.isUnlimited && totalCreditsVal === 0 && (
            <div className="flex flex-col md:flex-row items-start md:items-center gap-4 p-6 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-3xl border border-red-100 dark:border-red-800 w-full transition-colors">
              <div className="flex items-center gap-3 font-bold">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>
                  {profile.plan === 'pro' 
                    ? t('haircut.limit.pro', { date: getResetDate(profile.subscriptionDate) })
                    : t('haircut.limit.starter', { date: getResetDate(profile.subscriptionDate) })
                  }
                </span>
              </div>
              <Link to="/billing" className="px-6 py-2 bg-red-600 text-white rounded-xl font-black text-xs hover:bg-red-700 transition-all shadow-lg shadow-red-200 dark:shadow-none whitespace-nowrap">
                {t('haircut.limit.upgrade')}
              </Link>
            </div>
          )}
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-8">
          <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6 transition-colors">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center transition-colors">
                  {t('haircut.options.type')}
                </label>
                <select 
                  value={options.gender}
                  onChange={(e) => setOptions({...options, gender: e.target.value})}
                  className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white outline-none text-zinc-900 dark:text-white transition-colors"
                >
                  <option value="masculino">{t('haircut.options.male')}</option>
                  <option value="feminino">{t('haircut.options.female')}</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 flex items-center transition-colors">
                  {t('grooming.options.style')}
                </label>
                <select 
                  value={options.style}
                  onChange={(e) => setOptions({...options, style: e.target.value})}
                  className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white outline-none text-zinc-900 dark:text-white transition-colors"
                >
                  <option value="natural">{t('grooming.options.style.natural')}</option>
                  <option value="polished">{t('grooming.options.style.polished')}</option>
                  <option value="rugged">{t('grooming.options.style.rugged')}</option>
                  <option value="minimalist">{t('grooming.options.style.minimalist')}</option>
                </select>
              </div>
            </div>

            <button 
              onClick={handleGenerate}
              disabled={!image || loading}
              className="w-full py-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-zinc-200 dark:shadow-none"
            >
              {loading ? t('grooming.button.analyzing') : (
                <>
                  <Sparkles className="w-5 h-5" />
                  {t('grooming.button.analyze')}
                </>
              )}
            </button>
          </div>
        </div>

        <div>
          <UploadPhoto onUpload={setImage} isLoading={loading} />
        </div>
      </div>

      <AnimatePresence>
        {analysis && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-12 pt-12 border-t border-zinc-200 dark:border-zinc-800"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-zinc-50 dark:bg-zinc-900 p-8 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 space-y-6 h-full">
                  <div className="flex items-center gap-3">
                    <Info className="w-6 h-6 text-zinc-900 dark:text-white" />
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white">{t('grooming.results.analysis')}</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-white dark:bg-zinc-800 rounded-2xl border border-zinc-100 dark:border-zinc-700">
                      <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1">{t('grooming.faceShape')}</p>
                      <p className="font-bold text-zinc-900 dark:text-white">{analysis.faceShape}</p>
                    </div>
                    <div className="p-4 bg-white dark:bg-zinc-800 rounded-2xl border border-zinc-100 dark:border-zinc-700">
                      <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1">{t('grooming.bustAnalysis')}</p>
                      <p className="font-bold text-zinc-900 dark:text-white">{analysis.bustAnalysis}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-1">
                <StyleScore score={analysis.styleScore} />
              </div>
            </div>

            {groomedImage && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">{t('grooming.results.title')}</h2>
                  <div className="px-4 py-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-emerald-200 dark:border-emerald-800">
                    {t('gallery.ready') || 'Pronto para Compartilhar'}
                  </div>
                </div>
                
                <div className="relative group">
                  <img 
                    src={groomedImage} 
                    alt="Groomed Result" 
                    className="w-full aspect-square object-cover rounded-[2rem] shadow-2xl border-4 border-white dark:border-zinc-800"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-4 right-4 px-4 py-2 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-sm rounded-full text-[10px] font-black uppercase tracking-widest text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800">
                    {t('grooming.results.after')}
                  </div>
                </div>

                <div className="flex justify-end">
                  <ShareButton imageUrl={groomedImage} />
                </div>
              </div>
            )}

            <div className="space-y-8">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-6 h-6 text-emerald-500" />
                <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">{t('grooming.tips.title')}</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <TipCard 
                  icon={<Droplets className="w-5 h-5" />}
                  title={t('grooming.tips.skin')}
                  content={analysis.tips.skin}
                />
                {analysis.tips.beard && (
                  <TipCard 
                    icon={<Scissors className="w-5 h-5" />}
                    title={t('grooming.tips.beard')}
                    content={analysis.tips.beard}
                  />
                )}
                <TipCard 
                  icon={<Eye className="w-5 h-5" />}
                  title={t('grooming.tips.eyebrows')}
                  content={analysis.tips.eyebrows}
                />
                <TipCard 
                  icon={<Smile className="w-5 h-5" />}
                  title={t('grooming.tips.oral')}
                  content={analysis.tips.oral}
                />
                <TipCard 
                  icon={<User className="w-5 h-5" />}
                  title={t('grooming.tips.bust')}
                  content={analysis.tips.bust}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const TipCard = ({ icon, title, content }: { icon: React.ReactNode, title: string, content: string }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="bg-white dark:bg-zinc-900 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4"
  >
    <div className="w-10 h-10 bg-zinc-50 dark:bg-zinc-800 rounded-xl flex items-center justify-center text-zinc-900 dark:text-white border border-zinc-100 dark:border-zinc-700">
      {icon}
    </div>
    <div className="space-y-2">
      <h4 className="font-bold text-zinc-900 dark:text-white">{title}</h4>
      <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">{content}</p>
    </div>
  </motion.div>
);

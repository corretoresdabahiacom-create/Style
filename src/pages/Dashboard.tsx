import React from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '../firebase';
import { Scissors, Shirt, Sparkles, TrendingUp, Orbit, Trophy, Zap, Gift, CreditCard, Share2, Layers, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'motion/react';
import { AdBanner } from '../components/AdBanner';
import { DailyStreak } from '../components/DailyStreak';
import { StyleFeed } from '../components/StyleFeed';
import { LazySection } from '../components/LazySection';

export const Dashboard = () => {
  const [user] = useAuthState(auth);
  const { profile, claimInviteBonus } = useAuth();
  const { t, language } = useLanguage();

  const handleInvite = async () => {
    const text = `Confira o Style AI! O melhor simulador de estilos com IA. Use meu link: ${window.location.origin}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    
    // Claim bonus if not already claimed today
    const today = new Date().toLocaleDateString('en-CA');
    if (profile && profile.lastInviteDate !== today) {
      await claimInviteBonus();
    }
  };

  const stats = [
    { 
      label: t('dashboard.stats.dailyCredits'), 
      value: profile?.isUnlimited ? '∞' : (profile?.dailyCredits || 0), 
      icon: Zap,
      color: 'text-amber-500'
    },
    { 
      label: t('dashboard.stats.inviteCredits'), 
      value: profile?.isUnlimited ? '∞' : (profile?.inviteCredits || 0), 
      icon: Gift,
      color: 'text-emerald-500'
    },
    { 
      label: t('dashboard.stats.shareCredits') || 'Bônus de Partilha', 
      value: profile?.isUnlimited ? '∞' : (profile?.shareCredits || 0), 
      icon: Share2,
      color: 'text-pink-500'
    },
    { 
      label: t('dashboard.stats.permanentCredits'), 
      value: profile?.isUnlimited ? '∞' : (profile?.credits || 0), 
      icon: CreditCard,
      color: 'text-blue-500'
    },
  ];

  const today = new Date().toLocaleDateString('en-CA');
  const hasClaimedToday = profile?.lastInviteDate === today;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-12 pb-20"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-black text-zinc-900 dark:text-white tracking-tight transition-colors">
            {t('dashboard.welcome')}, {user?.displayName?.split(' ')[0]}!
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-lg font-medium transition-colors">{t('dashboard.question')}</p>
        </div>
        <div className="md:w-72">
          <DailyStreak />
        </div>
      </div>

      <AdBanner placement="dashboard" />
      
      {/* Viral Referral Banner */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative overflow-hidden bg-gradient-to-r from-emerald-600 to-teal-500 p-8 rounded-[2.5rem] text-white shadow-xl group"
      >
        <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:scale-110 transition-transform">
          <Trophy className="w-32 h-32" />
        </div>
        <div className="relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-widest border border-white/20">
            <TrendingUp className="w-3 h-3" />
            <span>{t('viral.referral.tag')}</span>
          </div>
          <h2 className="text-3xl font-black tracking-tighter uppercase leading-none">
            {t('viral.referral.title')}
          </h2>
          <p className="text-emerald-50 max-w-md text-sm font-medium">
            {t('viral.referral.desc')}
            <br />
            <span className="text-[10px] opacity-80 mt-2 block">
              {t('viral.share.bonus.desc') || 'Dica: Compartilhe suas criações para ganhar +1 crédito extra todos os dias!'}
            </span>
          </p>
          <button 
            onClick={handleInvite}
            disabled={hasClaimedToday}
            className={`px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg active:scale-95 ${
              hasClaimedToday 
                ? 'bg-emerald-800/50 text-emerald-200 cursor-not-allowed' 
                : 'bg-white text-emerald-600 hover:bg-emerald-50'
            }`}
          >
            {hasClaimedToday ? t('viral.referral.claimed') : t('viral.referral.button')}
          </button>
          {hasClaimedToday && (
            <p className="text-[10px] font-bold opacity-80 italic">
              {t('viral.referral.claimedDesc') || 'Você já resgatou seu bônus diário de convite!'}
            </p>
          )}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((s, i) => (
          <motion.div 
            key={i} 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white dark:bg-zinc-900 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center justify-between transition-colors"
          >
            <div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider">{s.label}</p>
              <p className="text-3xl font-black text-zinc-900 dark:text-white mt-1">{s.value}</p>
            </div>
            <div className="w-12 h-12 bg-zinc-100 dark:bg-zinc-800 rounded-2xl flex items-center justify-center transition-colors">
              <s.icon className={`w-6 h-6 ${s.color}`} />
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Link to="/haircut" className="group block h-full bg-white dark:bg-zinc-900 p-8 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 shadow-sm hover:border-zinc-900 dark:hover:border-white transition-all">
            <div className="w-16 h-16 bg-zinc-900 dark:bg-white rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Scissors className="text-white dark:text-zinc-900 w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">{t('nav.haircut')}</h2>
            <p className="text-zinc-600 dark:text-zinc-400">{t('dashboard.haircut.desc')}</p>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Link to="/outfit" className="group block h-full bg-white dark:bg-zinc-900 p-8 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 shadow-sm hover:border-zinc-900 dark:hover:border-white transition-all">
            <div className="w-16 h-16 bg-zinc-900 dark:bg-white rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Shirt className="text-white dark:text-zinc-900 w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">{t('nav.outfit')}</h2>
            <p className="text-zinc-600 dark:text-zinc-400">{t('dashboard.outfit.desc')}</p>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
        >
          <Link to="/closet" className="group block h-full bg-zinc-900 dark:bg-white p-8 rounded-[2rem] border border-zinc-800 dark:border-zinc-200 shadow-xl hover:scale-[1.02] transition-all">
            <div className="w-16 h-16 bg-white/10 dark:bg-zinc-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Sparkles className="text-white dark:text-zinc-900 w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-white dark:text-zinc-900 mb-2">{t('nav.fullStyle')}</h2>
            <p className="text-zinc-400 dark:text-zinc-500">{t('fullStyle.subtitle')}</p>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Link to="/grooming" className="group block h-full bg-white dark:bg-zinc-900 p-8 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 shadow-sm hover:border-zinc-900 dark:hover:border-white transition-all">
            <div className="w-16 h-16 bg-zinc-900 dark:bg-white rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <User className="text-white dark:text-zinc-900 w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">{t('nav.grooming')}</h2>
            <p className="text-zinc-600 dark:text-zinc-400">{t('grooming.subtitle')}</p>
          </Link>
        </motion.div>
      </div>

      <Link to="/nexus" className="block group relative overflow-hidden bg-zinc-900 dark:bg-black p-10 rounded-[2.5rem] border border-white/10 shadow-2xl transition-all hover:scale-[1.01]">
        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
          <Orbit className="w-48 h-48 animate-spin-slow" />
        </div>
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[10px] font-bold text-white uppercase tracking-widest mb-6">
            <Sparkles className="w-3 h-3" />
            <span>{t('dashboard.nexus.tag')}</span>
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">{t('nav.nexus')}</h2>
          <p className="text-zinc-400 max-w-md">{t('nexus.whatIsDesc')}</p>
        </div>
      </Link>

      <Link to="/art-direction" className="block group relative overflow-hidden bg-white dark:bg-zinc-900 p-10 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 shadow-sm transition-all hover:scale-[1.01] hover:border-zinc-900 dark:hover:border-white">
        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
          <Layers className="w-48 h-48 text-zinc-900 dark:text-white" />
        </div>
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-[10px] font-bold text-zinc-900 dark:text-white uppercase tracking-widest mb-6">
            <Sparkles className="w-3 h-3" />
            <span>{t('dashboard.artDirection.tag') || 'Professional Tool'}</span>
          </div>
          <h2 className="text-3xl font-bold text-zinc-900 dark:text-white mb-4">{t('nav.artDirection')}</h2>
          <p className="text-zinc-600 dark:text-zinc-400 max-w-md">{t('artDirection.subtitle')}</p>
        </div>
      </Link>

      <LazySection>
        <StyleFeed />
      </LazySection>
    </motion.div>
  );
};

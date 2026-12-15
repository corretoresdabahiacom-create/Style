import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, ArrowRight, ShieldCheck, Globe, Zap, Orbit, CircleDollarSign, Users, TrendingUp, Play, CheckCircle2, Star, ZapIcon } from 'lucide-react';
import { auth, signInWithGoogle } from '../firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useNavigate, Link } from 'react-router-dom';
import { DemoModal } from './DemoModal';
import { useLanguage } from '../contexts/LanguageContext';
import { Scissors, Shirt } from 'lucide-react';

export const Hero = () => {
  const [user] = useAuthState(auth);
  const navigate = useNavigate();
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const { t } = useLanguage();

  const handleStart = async () => {
    if (user) {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  };

  return (
    <section className="relative pt-32 pb-20 overflow-hidden min-h-[95vh] flex items-center bg-zinc-950 transition-colors">
      {/* Video Background */}
      <div className="absolute inset-0 -z-20 overflow-hidden">
        <div className="absolute inset-0 bg-zinc-950/70 backdrop-blur-[1px] z-10" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 z-20 pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] z-20 pointer-events-none" />
        <video 
          autoPlay 
          muted 
          loop 
          playsInline 
          className="w-full h-full object-cover scale-110"
          poster="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=1920"
        >
          <source src="https://player.vimeo.com/external/494252666.sd.mp4?s=72ad0734586753f2065d50443c5a7791c09d9540&profile_id=164&oauth2_token_id=57447761" type="video/mp4" />
        </video>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-20">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="inline-flex items-center gap-3 px-8 py-4 rounded-full bg-emerald-500/10 backdrop-blur-2xl border border-emerald-500/20 text-[11px] font-black text-emerald-400 mb-12 uppercase tracking-[0.4em] shadow-[0_0_40px_rgba(16,185,129,0.15)]"
          >
            <Sparkles className="w-5 h-5 animate-pulse" />
            <span>{t('hero.nexusTag')}</span>
          </motion.div>
          
          <h1 className="text-5xl md:text-8xl lg:text-[10rem] font-black tracking-tighter text-white mb-8 md:mb-12 leading-[0.8] drop-shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
            {t('landing.hero.title')}<br />
            <span className="text-emerald-400 italic font-serif font-light text-4xl md:text-[7rem] block mt-4 md:mt-6 tracking-tight">
              {t('hero.subtitle')}
            </span>
          </h1>
          
          <p className="max-w-2xl mx-auto text-lg md:text-2xl text-zinc-300 mb-12 md:mb-16 font-medium leading-relaxed opacity-90 px-4">
            {t('landing.hero.subtitle')}
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 px-4">
            <motion.button 
              whileHover={{ scale: 1.05, boxShadow: "0 20px 40px rgba(16,185,129,0.4)" }}
              whileTap={{ scale: 0.95 }}
              onClick={handleStart}
              className="w-full sm:w-auto px-12 py-6 bg-emerald-500 text-white rounded-full font-black text-xl flex items-center justify-center gap-4 group transition-all"
            >
              {user ? t('hero.dashboard') : t('landing.hero.cta')}
              <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
            </motion.button>
          </div>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="mt-24 flex flex-wrap justify-center items-center gap-16 opacity-50 grayscale hover:grayscale-0 transition-all duration-1000"
          >
            <div className="flex items-center gap-3 text-white font-black text-sm uppercase tracking-[0.2em]">
              <Star className="w-6 h-6 text-yellow-500 fill-current" />
              <span>4.9/5 Rating</span>
            </div>
            <div className="flex items-center gap-3 text-white font-black text-sm uppercase tracking-[0.2em]">
              <Users className="w-6 h-6 text-blue-400" />
              <span>100k+ Users</span>
            </div>
            <div className="flex items-center gap-3 text-white font-black text-sm uppercase tracking-[0.2em]">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
              <span>Secure AI</span>
            </div>
          </motion.div>
        </motion.div>
      </div>
      
      {/* Subliminal Gradient Overlays */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none -z-10">
        <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-emerald-500/10 rounded-full blur-[150px] animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[800px] h-[800px] bg-blue-500/10 rounded-full blur-[150px] animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <AnimatePresence>
        {isDemoOpen && (
          <DemoModal isOpen={isDemoOpen} onClose={() => setIsDemoOpen(false)} />
        )}
      </AnimatePresence>
    </section>
  );
};

export const ValueProposition = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const items = [
    {
      title: t('landing.value.title'),
      desc: t('landing.value.desc'),
      icon: CircleDollarSign,
      color: 'bg-emerald-500',
      tag: 'ROI 300%'
    },
    {
      title: t('landing.family.title'),
      desc: t('landing.family.desc'),
      icon: Users,
      color: 'bg-blue-500',
      tag: 'Family Safe'
    },
    {
      title: t('landing.business.title'),
      desc: t('landing.business.desc'),
      icon: TrendingUp,
      color: 'bg-amber-500',
      tag: 'Enterprise'
    }
  ];

  return (
    <section className="py-32 bg-white dark:bg-zinc-950 transition-colors relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid md:grid-cols-3 gap-10 mb-32">
          {items.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -15, scale: 1.02 }}
              className="relative p-12 rounded-[4rem] bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 space-y-8 shadow-xl hover:shadow-2xl transition-all duration-500"
            >
              <div className="absolute top-8 right-8 text-[10px] font-black text-zinc-500 dark:text-zinc-600 uppercase tracking-widest">
                {item.tag}
              </div>
              <div className={`w-20 h-20 ${item.color} rounded-[1.8rem] flex items-center justify-center shadow-2xl`}>
                <item.icon className="text-white w-10 h-10" />
              </div>
              <h3 className="text-3xl font-black text-zinc-900 dark:text-white tracking-tight">{item.title}</h3>
              <p className="text-zinc-700 dark:text-zinc-400 text-lg font-medium leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>

        <div className="relative p-10 md:p-24 rounded-[3rem] md:rounded-[5rem] bg-zinc-900 text-white overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.3)]">
          <div className="relative z-10 grid lg:grid-cols-2 gap-12 md:gap-20 items-center">
            <div className="space-y-8 md:space-y-10">
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/10"
              >
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>Ultimate Visual Sync</span>
              </motion.div>
              <h2 className="text-4xl md:text-8xl font-black tracking-tighter leading-[0.85]">
                {t('landing.completeLook.title')}
              </h2>
              <p className="text-zinc-300 dark:text-zinc-400 text-lg md:text-2xl font-medium leading-relaxed max-w-xl">
                {t('landing.completeLook.subtitle')}
              </p>
              <button 
                onClick={() => navigate('/login')}
                className="w-full sm:w-auto px-10 md:px-12 py-5 md:py-6 bg-white text-zinc-900 rounded-[2rem] md:rounded-[2.5rem] font-black text-lg md:text-xl flex items-center justify-center gap-4 hover:bg-emerald-400 hover:text-white transition-all group shadow-2xl"
              >
                {t('landing.completeLook.cta')}
                <ArrowRight className="w-6 h-6 md:w-8 md:h-8 group-hover:translate-x-3 transition-transform" />
              </button>
            </div>
            <div className="relative">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-6">
                  <motion.div 
                    whileHover={{ scale: 1.05, rotate: -2 }}
                    className="aspect-[3/4] rounded-[3rem] bg-zinc-800 border border-white/10 overflow-hidden relative group shadow-2xl"
                  >
                    <img 
                      src="https://picsum.photos/seed/hair_vibrant/800/1200" 
                      alt="Hair" 
                      className="w-full h-full object-cover opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-all duration-1000"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-20 h-20 bg-white/10 backdrop-blur-2xl rounded-3xl flex items-center justify-center border border-white/20 shadow-2xl">
                        <Scissors className="w-10 h-10 text-white" />
                      </div>
                    </div>
                    <div className="absolute bottom-8 left-0 right-0 text-center">
                      <span className="text-[11px] font-black uppercase tracking-[0.3em] bg-emerald-500 px-5 py-2 rounded-full shadow-lg">{t('landing.completeLook.haircut')}</span>
                    </div>
                  </motion.div>
                </div>
                <div className="space-y-6 pt-16">
                  <motion.div 
                    whileHover={{ scale: 1.05, rotate: 2 }}
                    className="aspect-[3/4] rounded-[3rem] bg-zinc-800 border border-white/10 overflow-hidden relative group shadow-2xl"
                  >
                    <img 
                      src="https://picsum.photos/seed/outfit_vibrant/800/1200" 
                      alt="Outfit" 
                      className="w-full h-full object-cover opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-all duration-1000"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-20 h-20 bg-white/10 backdrop-blur-2xl rounded-3xl flex items-center justify-center border border-white/20 shadow-2xl">
                        <Shirt className="w-10 h-10 text-white" />
                      </div>
                    </div>
                    <div className="absolute bottom-8 left-0 right-0 text-center">
                      <span className="text-[11px] font-black uppercase tracking-[0.3em] bg-blue-500 px-5 py-2 rounded-full shadow-lg">{t('landing.completeLook.outfit')}</span>
                    </div>
                  </motion.div>
                </div>
              </div>
              {/* Subliminal Glow */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-emerald-500 rounded-full blur-[100px] opacity-40 animate-pulse" />
            </div>
          </div>
          <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-br from-emerald-500/20 via-transparent to-blue-500/10 pointer-events-none" />
        </div>
      </div>
    </section>
  );
};

export const HowItWorks = () => {
  const { t } = useLanguage();
  const steps = [
    {
      title: t('landing.howItWorks.step1.title'),
      desc: t('landing.howItWorks.step1.desc'),
      icon: ShieldCheck,
      color: 'bg-blue-500'
    },
    {
      title: t('landing.howItWorks.step2.title'),
      desc: t('landing.howItWorks.step2.desc'),
      icon: ZapIcon,
      color: 'bg-emerald-500'
    },
    {
      title: t('landing.howItWorks.step3.title'),
      desc: t('landing.howItWorks.step3.desc'),
      icon: Sparkles,
      color: 'bg-purple-500'
    }
  ];

  return (
    <section className="py-32 bg-zinc-50 dark:bg-zinc-900 transition-colors relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-24">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-7xl font-black tracking-tighter text-zinc-900 dark:text-white mb-6 uppercase"
          >
            {t('landing.howItWorks.title')}
          </motion.h2>
          <div className="w-24 h-2 bg-emerald-500 mx-auto rounded-full" />
        </div>

        <div className="grid md:grid-cols-3 gap-12">
          {steps.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.2 }}
              className="relative p-10 rounded-[3rem] bg-white dark:bg-zinc-800 border border-zinc-100 dark:border-white/5 shadow-xl hover:shadow-2xl transition-all group"
            >
              <div className={`w-16 h-16 ${step.color} rounded-2xl flex items-center justify-center mb-8 shadow-lg group-hover:scale-110 transition-transform`}>
                <step.icon className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-black text-zinc-900 dark:text-white mb-4 tracking-tight">{step.title}</h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-lg font-medium leading-relaxed">{step.desc}</p>
              
              {i < 2 && (
                <div className="hidden lg:block absolute top-1/2 -right-6 translate-x-1/2 -translate-y-1/2 z-20">
                  <ArrowRight className="w-8 h-8 text-zinc-300 dark:text-zinc-700" />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export const NeuroSection = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const triggers = [
    {
      title: t('landing.neuro.item1.title'),
      desc: t('landing.neuro.item1.desc'),
      icon: ZapIcon,
      color: 'text-yellow-400',
      subliminal: 'Instant Decision'
    },
    {
      title: t('landing.neuro.item2.title'),
      desc: t('landing.neuro.item2.desc'),
      icon: ShieldCheck,
      color: 'text-emerald-400',
      subliminal: 'Unshakable Confidence'
    },
    {
      title: t('landing.neuro.item3.title'),
      desc: t('landing.neuro.item3.desc'),
      icon: Globe,
      color: 'text-blue-400',
      subliminal: 'Global Exclusivity'
    }
  ];

  return (
    <section className="py-40 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white overflow-hidden relative transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-32">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            className="text-emerald-500 font-black text-xs uppercase tracking-[0.5em] mb-6"
          >
            Psychological Mastery
          </motion.div>
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-8xl font-black tracking-tighter mb-10 leading-[0.8] uppercase text-zinc-900 dark:text-white"
          >
            {t('landing.neuro.title')}
          </motion.h2>
          <div className="w-32 md:w-48 h-2 md:h-3 bg-emerald-500 mx-auto rounded-full shadow-[0_0_30px_rgba(16,185,129,0.5)]" />
        </div>

        <div className="grid md:grid-cols-3 gap-12 md:gap-20">
          {triggers.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.2, type: "spring", stiffness: 100 }}
              className="relative p-10 md:p-16 rounded-[3rem] md:rounded-[5rem] bg-white dark:bg-white/5 border border-zinc-200 dark:border-white/10 hover:bg-zinc-100 dark:hover:bg-white/10 transition-all group cursor-default shadow-xl dark:shadow-none"
            >
              <div className="absolute -top-8 md:-top-10 left-10 md:left-16 w-20 h-20 md:w-24 md:h-24 bg-zinc-900 dark:bg-zinc-900 rounded-[1.5rem] md:rounded-[2rem] flex items-center justify-center border border-zinc-200 dark:border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                <item.icon className={`w-10 h-10 md:w-12 md:h-12 ${item.color}`} />
              </div>
              <div className="absolute top-8 right-10 md:right-12 text-[8px] font-black text-zinc-500 dark:text-white/20 uppercase tracking-[0.4em]">
                {item.subliminal}
              </div>
              <h3 className="text-3xl md:text-4xl font-black mb-6 md:mb-8 mt-4 md:mt-6 tracking-tight text-zinc-900 dark:text-white">{item.title}</h3>
              <p className="text-zinc-700 dark:text-zinc-400 text-xl md:text-2xl leading-relaxed font-medium opacity-80 group-hover:opacity-100 transition-opacity">
                {item.desc}
              </p>
            </motion.div>
          ))}
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-24 md:mt-40 text-center px-4"
        >
          <button 
            onClick={() => navigate('/signup')}
            className="relative group w-full sm:w-auto px-12 md:px-20 py-8 md:py-10 bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 rounded-[2.5rem] md:rounded-[4rem] font-black text-xl md:text-3xl hover:scale-105 transition-all shadow-[0_0_80px_rgba(0,0,0,0.15)] dark:shadow-[0_0_80px_rgba(255,255,255,0.15)] overflow-hidden"
          >
            <div className="absolute inset-0 bg-emerald-500 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
            <span className="relative z-10 group-hover:text-white transition-colors">{t('landing.neuro.cta')}</span>
          </button>
          <p className="mt-8 text-zinc-500 font-black text-xs uppercase tracking-[0.3em] animate-pulse">
            Join the elite 1% today
          </p>
        </motion.div>
      </div>
      
      {/* Immersive background elements */}
      <div className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-emerald-500/5 rounded-full blur-[200px] -z-0 animate-pulse" />
      <div className="absolute bottom-0 left-0 w-[1000px] h-[1000px] bg-blue-500/5 rounded-full blur-[200px] -z-0 animate-pulse" style={{ animationDelay: '3s' }} />
    </section>
  );
};

export const FeatureShowcase = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState(0);

  const showcases = [
    {
      id: 'hair',
      title: t('landing.features.showcase.hair.title'),
      desc: t('landing.features.showcase.hair.desc'),
      image: 'https://picsum.photos/seed/hair_showcase/1200/800',
      color: 'from-emerald-500 to-teal-600',
      icon: Scissors
    },
    {
      id: 'outfit',
      title: t('landing.features.showcase.outfit.title'),
      desc: t('landing.features.showcase.outfit.desc'),
      image: 'https://picsum.photos/seed/outfit_showcase/1200/800',
      color: 'from-blue-500 to-indigo-600',
      icon: Shirt
    },
    {
      id: 'nexus',
      title: t('landing.features.showcase.nexus.title'),
      desc: t('landing.features.showcase.nexus.desc'),
      image: 'https://picsum.photos/seed/nexus_showcase/1200/800',
      color: 'from-purple-500 to-pink-600',
      icon: Orbit
    }
  ];

  return (
    <section className="py-40 bg-white dark:bg-black text-zinc-900 dark:text-white overflow-hidden relative transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-center mb-16 md:mb-24 px-4"
        >
          <h2 className="text-4xl md:text-8xl font-black tracking-tighter mb-6 uppercase italic text-zinc-900 dark:text-white transition-colors">
            {t('landing.features.showcase.title')}
          </h2>
          <p className="text-zinc-700 dark:text-zinc-400 text-lg md:text-2xl max-w-3xl mx-auto font-medium transition-colors">
            {t('landing.features.showcase.subtitle')}
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-12 gap-8 md:gap-12 items-center">
          <div className="lg:col-span-4 space-y-4 px-4">
            {showcases.map((s, i) => (
              <motion.button
                key={s.id}
                onClick={() => setActiveTab(i)}
                className={`w-full text-left p-6 md:p-8 rounded-[1.5rem] md:rounded-[2rem] transition-all duration-500 border-2 ${
                  activeTab === i 
                    ? `bg-gradient-to-br ${s.color} border-white/20 shadow-2xl scale-105 text-white` 
                    : 'bg-zinc-100 dark:bg-zinc-900/50 border-transparent hover:border-zinc-200 dark:hover:border-white/10 text-zinc-900 dark:text-white'
                }`}
                whileHover={{ x: 10 }}
              >
                <div className="flex items-center gap-4 md:gap-6">
                  <div className={`w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-2xl flex items-center justify-center ${activeTab === i ? 'bg-white/20' : 'bg-zinc-200 dark:bg-zinc-800'}`}>
                    <s.icon className={`w-6 h-6 md:w-8 md:h-8 ${activeTab === i ? 'text-white' : 'text-zinc-500'}`} />
                  </div>
                  <div>
                    <h3 className="text-xl md:text-2xl font-black tracking-tight mb-1">{s.title}</h3>
                    <div className={`h-1 rounded-full transition-all duration-500 ${activeTab === i ? 'w-full bg-white/40' : 'w-0 bg-transparent'}`} />
                  </div>
                </div>
              </motion.button>
            ))}
          </div>

          <div className="lg:col-span-8 relative px-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, scale: 0.95, x: 20 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 1.05, x: -20 }}
                transition={{ duration: 0.5, ease: "circOut" }}
                className="relative aspect-[16/10] rounded-[2rem] md:rounded-[3rem] overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.8)] border-4 border-white/10"
              >
                <img 
                  src={showcases[activeTab].image} 
                  alt={showcases[activeTab].title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className={`absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60`} />
                <div className="absolute bottom-6 md:bottom-12 left-6 md:left-12 right-6 md:right-12">
                  <motion.p 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-xl md:text-3xl font-bold leading-tight text-white"
                  >
                    {showcases[activeTab].desc}
                  </motion.p>
                </div>
              </motion.div>
            </AnimatePresence>
            
            {/* Decorative elements */}
            <div className={`absolute -top-10 md:-top-20 -right-10 md:-right-20 w-48 md:w-64 h-48 md:h-64 bg-gradient-to-br ${showcases[activeTab].color} rounded-full blur-[100px] opacity-20 transition-all duration-1000`} />
          </div>
        </div>
      </div>
    </section>
  );
};

export const Features = () => {
  const { t } = useLanguage();
  const features = [
    {
      icon: Globe,
      title: t('features.styles.title'),
      description: t('features.styles.desc'),
      image: 'https://picsum.photos/seed/styles/800/600'
    },
    {
      icon: Orbit,
      title: t('nav.nexus'),
      description: t('features.nexus.desc'),
      image: 'https://picsum.photos/seed/nexus/800/600'
    },
    {
      icon: Scissors,
      title: t('features.grooming.title'),
      description: t('features.grooming.desc'),
      image: 'https://picsum.photos/seed/grooming/800/600'
    },
    {
      icon: Sparkles,
      title: t('features.art.title'),
      description: t('features.art.desc'),
      image: 'https://picsum.photos/seed/art/800/600'
    },
    {
      icon: ShieldCheck,
      title: t('features.privacy.title'),
      description: t('features.privacy.desc'),
      image: 'https://picsum.photos/seed/privacy/800/600'
    }
  ];

  return (
    <section className="py-40 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white overflow-hidden relative transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-32">
          <motion.h2 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            className="text-6xl md:text-8xl lg:text-[10rem] font-black tracking-tighter mb-10 leading-none uppercase text-zinc-900 dark:text-white"
          >
            {t('features.title')}
          </motion.h2>
          <div className="w-40 h-2 bg-emerald-500 mx-auto rounded-full shadow-lg" />
        </div>
        
        <div className="space-y-40">
          {features.map((f, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, x: i % 2 === 0 ? -50 : 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className={`flex flex-col ${i % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'} items-center gap-20`}
            >
              <div className="flex-1 space-y-10">
                <div className="w-24 h-24 bg-white dark:bg-white/10 backdrop-blur-3xl rounded-[2.5rem] flex items-center justify-center border border-zinc-200 dark:border-white/10 shadow-2xl">
                  <f.icon className="text-emerald-400 w-12 h-12" />
                </div>
                <h3 className="text-4xl md:text-7xl font-black tracking-tight leading-none">{f.title}</h3>
                <p className="text-zinc-700 dark:text-zinc-400 text-xl md:text-2xl leading-relaxed font-medium max-w-xl">{f.description}</p>
                <div className="flex items-center gap-4 text-emerald-600 dark:text-emerald-400 font-black text-sm uppercase tracking-widest">
                  <CheckCircle2 className="w-6 h-6" />
                  <span>Available Now</span>
                </div>
              </div>
              <div className="flex-1 relative group w-full px-4">
                <div className="absolute inset-0 bg-emerald-500/20 rounded-[2.5rem] md:rounded-[4rem] blur-[50px] opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                <motion.div 
                  whileHover={{ scale: 1.05, rotate: i % 2 === 0 ? 2 : -2 }}
                  className="relative aspect-video rounded-[2.5rem] md:rounded-[4rem] overflow-hidden border-4 md:border-8 border-white/5 shadow-[0_50px_100px_rgba(0,0,0,0.5)]"
                >
                  <img 
                    src={f.image} 
                    alt={f.title} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                </motion.div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[1200px] aspect-square bg-emerald-500/5 rounded-full blur-[200px] -z-0" />
    </section>
  );
};

export const Pricing = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const plans = [
    {
      name: t('pricing.starter.title'),
      price: t('pricing.starter.price'),
      features: [
        { text: t('pricing.starter.desc'), icon: Zap },
        { text: t('pricing.features.basicStyles'), icon: CheckCircle2 },
        { text: t('pricing.features.emailSupport'), icon: CheckCircle2 }
      ],
      button: t('pricing.starter.cta'),
      path: '/signup',
      color: 'emerald'
    },
    {
      name: t('pricing.pro.title'),
      price: t('pricing.pro.price'),
      annualPrice: t('pricing.pro.annual'),
      features: [
        { text: t('pricing.pro.desc'), icon: Zap },
        { text: t('pricing.features.allCountries'), icon: Globe },
        { text: t('pricing.features.highRes'), icon: Sparkles },
        { text: t('pricing.features.priority'), icon: ZapIcon }
      ],
      button: t('pricing.pro.cta'),
      popular: true,
      save: t('landing.pricing.save'),
      path: '/checkout',
      color: 'emerald'
    },
    {
      name: t('pricing.business.title'),
      price: t('pricing.business.price'),
      features: [
        { text: t('pricing.business.desc'), icon: Zap },
        { text: t('pricing.features.apiAccess'), icon: Orbit },
        { text: t('pricing.features.whiteLabel'), icon: ShieldCheck },
        { text: t('pricing.features.support247'), icon: Users }
      ],
      button: t('pricing.business.cta'),
      path: '/checkout',
      color: 'emerald',
      disabled: true
    }
  ];

  return (
    <section id="pricing" className="py-32 bg-white dark:bg-zinc-950 transition-colors relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-24">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-7xl font-black tracking-tighter text-zinc-900 dark:text-white mb-6"
          >
            {t('pricing.title')}
          </motion.h2>
          <p className="text-zinc-600 dark:text-zinc-400 text-xl font-medium max-w-2xl mx-auto">
            {t('pricing.subtitle')}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 px-4">
          {plans.map((p, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`relative p-8 md:p-10 rounded-[2.5rem] md:rounded-[3.5rem] border-2 transition-all duration-500 hover:scale-[1.02] ${
                p.popular 
                  ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-500/5 shadow-[0_20px_50px_rgba(16,185,129,0.1)]' 
                  : 'border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm'
              }`}
            >
              {p.popular && (
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 px-6 py-2 bg-emerald-500 text-white text-xs font-black rounded-full shadow-lg tracking-widest uppercase flex items-center gap-2">
                  <Zap className="w-3 h-3 fill-current" />
                  {t('pricing.popular')}
                </div>
              )}
              
              {p.save && (
                <div className="absolute top-8 right-8 bg-blue-600 text-white px-4 py-1 rounded-full text-[10px] font-black tracking-widest uppercase shadow-lg animate-bounce">
                  {p.save}
                </div>
              )}
              
              <div className="mb-8 md:mb-10">
                <h3 className="text-2xl md:text-3xl font-black text-zinc-900 dark:text-white mb-4">{p.name}</h3>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl md:text-5xl font-black text-zinc-900 dark:text-white tracking-tighter">{p.price}</span>
                  {!p.disabled && p.price !== 'R$ 0' && p.price !== '$0' && (
                    <span className="text-zinc-600 dark:text-zinc-400 font-bold">{t('pricing.month')}</span>
                  )}
                </div>
                {p.annualPrice && (
                  <p className="text-emerald-500 font-bold mt-2 text-sm uppercase tracking-wider">
                    {p.annualPrice}
                  </p>
                )}
                {p.annualPrice && (
                  <p className="text-zinc-500 dark:text-zinc-400 mt-2 text-xs">
                    {t('pricing.renewal', { price: p.price })}
                  </p>
                )}
              </div>

              <ul className="space-y-4 md:space-y-6 mb-10 md:mb-12">
                {p.features.map((f, j) => (
                  <li key={j} className="flex items-center gap-4 text-zinc-800 dark:text-zinc-300 font-medium text-sm md:text-base">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${p.popular ? 'bg-emerald-500/20 text-emerald-600' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'}`}>
                      <f.icon className="w-4 h-4" />
                    </div>
                    <span>{f.text}</span>
                  </li>
                ))}
              </ul>

              <button 
                onClick={() => !p.disabled && navigate(p.path)}
                disabled={p.disabled}
                className={`w-full py-5 md:py-6 rounded-[1.5rem] md:rounded-[2rem] font-black text-base md:text-lg transition-all shadow-xl hover:shadow-2xl active:scale-95 ${
                  p.popular 
                    ? 'bg-emerald-500 text-white hover:bg-emerald-600' 
                    : p.disabled
                    ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed'
                    : 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-100'
                }`}
              >
                {p.button}
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Background decoration */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full -z-10 pointer-events-none opacity-20">
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-emerald-200 dark:bg-emerald-900/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-blue-200 dark:bg-blue-900/20 rounded-full blur-[100px]" />
      </div>
    </section>
  );
};

export const VideoShowcase = () => {
  const { t } = useLanguage();
  const [activeFeature, setActiveFeature] = useState(0);

  const features = [
    {
      title: t('video.feat1') || 'Simulação em Tempo Real',
      video: "https://player.vimeo.com/external/459389137.sd.mp4?s=9644a423d75d69927f745d472166e1d47f8338d5&profile_id=164&oauth2_token_id=57447761",
      poster: "https://images.unsplash.com/photo-1558603668-6570496b66f8?auto=format&fit=crop&q=80&w=1920",
      status: "Analyzing Hair..."
    },
    {
      title: t('video.feat2') || 'Fidelidade Facial 100%',
      video: "https://player.vimeo.com/external/434045526.sd.mp4?s=c27db344f62714b6a5847133e1a6ac37743db8a6&profile_id=164&oauth2_token_id=57447761",
      poster: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=1920",
      status: "Face Mapping..."
    },
    {
      title: t('video.feat3') || 'Sugestões Inteligentes',
      video: "https://player.vimeo.com/external/517090025.sd.mp4?s=9644a423d75d69927f745d472166e1d47f8338d5&profile_id=164&oauth2_token_id=57447761",
      poster: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=1920",
      status: "Style Match..."
    }
  ];

  return (
    <section className="py-32 bg-zinc-50 dark:bg-zinc-900 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">
              <Play className="w-3 h-3 fill-current" />
              <span>{t('video.tag') || 'Veja em Ação'}</span>
            </div>
            <h2 className="text-5xl md:text-7xl font-black text-zinc-900 dark:text-white tracking-tighter leading-[0.9] transition-colors">
              {t('video.title') || 'A Revolução do Estilo Pessoal'}
            </h2>
            <p className="text-xl text-zinc-600 dark:text-zinc-400 font-medium leading-relaxed transition-colors">
              {t('video.desc') || 'Assista como nossa inteligência artificial transforma sua aparência em segundos. Do corte de cabelo perfeito ao look completo para qualquer ocasião.'}
            </p>
            <div className="flex flex-col gap-4">
              {features.map((item, i) => (
                <button 
                  key={i} 
                  onClick={() => setActiveFeature(i)}
                  className={`flex items-center gap-4 p-4 rounded-2xl transition-all text-left ${activeFeature === i ? 'bg-white dark:bg-zinc-800 shadow-xl scale-[1.02]' : 'hover:bg-zinc-100 dark:hover:bg-zinc-800/50'}`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${activeFeature === i ? 'bg-emerald-500 text-white' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500'}`}>
                    {i === 0 ? <Scissors className="w-5 h-5" /> : i === 1 ? <Users className="w-5 h-5" /> : <Shirt className="w-5 h-5" />}
                  </div>
                  <div className="flex-1">
                    <p className={`font-black uppercase tracking-widest text-[10px] ${activeFeature === i ? 'text-emerald-500' : 'text-zinc-400'}`}>Feature 0{i + 1}</p>
                    <p className={`text-lg font-bold ${activeFeature === i ? 'text-zinc-900 dark:text-white' : 'text-zinc-500'}`}>{item.title}</p>
                  </div>
                  {activeFeature === i && <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <AnimatePresence mode="wait">
              <motion.div 
                key={activeFeature}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="relative aspect-video rounded-[3rem] overflow-hidden shadow-2xl border-8 border-white dark:border-zinc-800 transition-colors group"
              >
                <video 
                  autoPlay 
                  muted 
                  loop 
                  playsInline 
                  key={features[activeFeature].video}
                  className="w-full h-full object-cover"
                  poster={features[activeFeature].poster}
                >
                  <source src={features[activeFeature].video} type="video/mp4" />
                </video>
                
                {/* App UI Overlay Simulation */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute top-8 left-8 flex items-center gap-3">
                    <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 flex items-center justify-center">
                      {activeFeature === 0 ? <Scissors className="w-6 h-6 text-white" /> : activeFeature === 1 ? <Users className="w-6 h-6 text-white" /> : <Shirt className="w-6 h-6 text-white" />}
                    </div>
                    <div className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-xl border border-white/20">
                      <span className="text-[10px] font-black text-white uppercase tracking-widest animate-pulse">{features[activeFeature].status}</span>
                    </div>
                  </div>

                  <div className="absolute bottom-8 right-8 flex items-center gap-3">
                    <div className="px-4 py-2 bg-emerald-500/80 backdrop-blur-md rounded-xl border border-white/20">
                      <span className="text-[10px] font-black text-white uppercase tracking-widest">Match Found: 98%</span>
                    </div>
                    <div className="w-12 h-12 bg-emerald-500/80 backdrop-blur-md rounded-2xl border border-white/20 flex items-center justify-center">
                      <Sparkles className="w-6 h-6 text-white" />
                    </div>
                  </div>

                  {/* Scanning Line Effect */}
                  <motion.div 
                    animate={{ top: ['0%', '100%', '0%'] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                    className="absolute left-0 right-0 h-1 bg-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.5)] z-10"
                  />

                  {/* Biometric Scan Circle */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <motion.div 
                      animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.6, 0.3] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="w-48 h-48 border-2 border-emerald-500/30 rounded-full flex items-center justify-center"
                    >
                      <div className="w-40 h-40 border border-emerald-500/20 rounded-full flex items-center justify-center">
                        <div className="w-1 h-1 bg-emerald-500 rounded-full" />
                      </div>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Star, TrendingUp, Sparkles } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface StyleScoreProps {
  score?: number;
  onComplete?: () => void;
}

export const StyleScore = ({ score: initialScore, onComplete }: StyleScoreProps) => {
  const { t } = useLanguage();
  const [displayScore, setDisplayScore] = useState(0);
  const [isAnimating, setIsAnimating] = useState(true);
  const targetScore = initialScore || Math.floor(Math.random() * 21) + 80; // 80-100

  useEffect(() => {
    let start = 0;
    const duration = 2000;
    const increment = targetScore / (duration / 16);

    const timer = setInterval(() => {
      start += increment;
      if (start >= targetScore) {
        setDisplayScore(targetScore);
        setIsAnimating(false);
        clearInterval(timer);
        onComplete?.();
      } else {
        setDisplayScore(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [targetScore, onComplete]);

  return (
    <div className="bg-zinc-900 dark:bg-black p-8 rounded-[2.5rem] text-white border border-white/10 shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 right-0 p-8 opacity-10">
        <Trophy className="w-32 h-32 animate-pulse" />
      </div>

      <div className="relative z-10 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
            <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
          </div>
          <div>
            <h3 className="text-xl font-black uppercase tracking-tighter">{t('viral.score.title')}</h3>
            <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest">{t('viral.score.desc')}</p>
          </div>
        </div>

        <div className="flex items-baseline gap-2">
          <motion.span 
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-7xl font-black tracking-tighter tabular-nums"
          >
            {displayScore}
          </motion.span>
          <span className="text-2xl font-black text-zinc-500">/100</span>
        </div>

        <div className="space-y-4">
          <div className="h-3 bg-white/10 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${(displayScore / 100) * 100}%` }}
              className="h-full bg-gradient-to-r from-amber-400 to-orange-500"
            />
          </div>

          <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-zinc-500">
            <div className="flex items-center gap-2">
              <Sparkles className="w-3 h-3" />
              <span>{displayScore > 90 ? 'Elite Style' : 'Pro Style'}</span>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {!isAnimating && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="pt-4 flex gap-3"
            >
              <div className="px-4 py-2 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30 text-[10px] font-black uppercase tracking-widest">
                {t('viral.score.harmony') || 'Harmonia Perfeita'}
              </div>
              <div className="px-4 py-2 bg-blue-500/20 text-blue-400 rounded-xl border border-blue-500/30 text-[10px] font-black uppercase tracking-widest">
                {t('viral.score.trend') || 'Tendência 2026'}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Flame, CheckCircle2, Circle, Sparkles, Loader2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';

export const DailyStreak = () => {
  const { t } = useLanguage();
  const { profile, claimDailyBonus } = useAuth();
  const [loading, setLoading] = useState(false);
  const [claimed, setClaimed] = useState(false);

  const streak = profile?.streak || 0;
  const today = new Date().toLocaleDateString('en-CA');
  const isClaimedToday = profile?.lastDailyUpdate === today;

  // Calculate bonus amount (2 base + streak bonus, max 5)
  const bonusAmount = Math.min(5, 2 + Math.floor(streak / 5));

  const handleClaim = async () => {
    if (isClaimedToday || loading) return;
    setLoading(true);
    try {
      const success = await claimDailyBonus();
      if (success) {
        setClaimed(true);
        setTimeout(() => setClaimed(false), 3000);
      }
    } catch (error) {
      console.error('Error claiming bonus:', error);
    } finally {
      setLoading(false);
    }
  };

  // Generate days array based on streak
  const days = Array.from({ length: 5 }, (_, i) => {
    const dayNum = i + 1;
    // This is a simplified view: if streak is 7, we show 5 days as completed
    // If streak is 2, we show 2 days as completed
    return streak >= dayNum;
  });

  return (
    <div className="bg-zinc-900 dark:bg-black text-white p-8 rounded-[2.5rem] border border-white/10 shadow-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-500/20 rounded-xl">
            <Flame className="w-6 h-6 text-amber-500 animate-pulse" />
          </div>
          <div>
            <h3 className="font-black text-xl tracking-tighter uppercase italic">{t('viral.streak.title')}</h3>
            <p className="text-xs text-zinc-500">{t('viral.streak.desc')}</p>
          </div>
        </div>
        <div className="text-4xl font-black text-amber-500 italic">{streak}</div>
      </div>

      <div className="flex items-center justify-between gap-2">
        {days.map((completed, idx) => (
          <div key={idx} className="flex-1 flex flex-col items-center gap-2">
            <div className={`w-full h-1.5 rounded-full transition-colors ${completed ? 'bg-amber-500' : 'bg-zinc-800'}`} />
            {completed ? (
              <CheckCircle2 className="w-5 h-5 text-amber-500" />
            ) : (
              <Circle className="w-5 h-5 text-zinc-800" />
            )}
            <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">D{idx + 1}</span>
          </div>
        ))}
      </div>

      <div className="pt-4 border-t border-white/5 space-y-4">
        <div className="flex items-center justify-between text-xs">
          <span className="text-zinc-500">{t('viral.daily.bonus')}:</span>
          <span className="font-bold text-emerald-400">+{bonusAmount} {t('dashboard.stats.credits')}</span>
        </div>

        <button
          onClick={handleClaim}
          disabled={isClaimedToday || loading}
          className={`w-full py-3 rounded-xl font-black text-sm uppercase tracking-tighter flex items-center justify-center gap-2 transition-all ${
            isClaimedToday
              ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
              : 'bg-white text-zinc-900 hover:scale-[1.02] active:scale-[0.98]'
          }`}
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : claimed ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              {t('common.success')}
            </>
          ) : isClaimedToday ? (
            t('common.claimed')
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              {t('viral.daily.bonus')}
            </>
          )}
        </button>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { BarChart3, Sparkles, Zap, Clock } from 'lucide-react';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, where, getDocs, limit, orderBy } from 'firebase/firestore';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuthState } from 'react-firebase-hooks/auth';
import { AdBanner } from '../components/AdBanner';

export const AnalyticsPage = () => {
  const { t } = useLanguage();
  const [user] = useAuthState(auth);
  const [stats, setStats] = useState({
    totalGenerations: 0,
  });
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const gensQuery = query(
          collection(db, 'generations'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc'),
          limit(10)
        );
        const gensSnap = await getDocs(gensQuery);
        
        // For total generations, we'd ideally use a count query, but for now we'll just use the size of a broader query or just show recent count if we don't want to fetch all.
        // Let's fetch all user generations to get the count.
        const allGensQuery = query(
          collection(db, 'generations'),
          where('userId', '==', user.uid)
        );
        const allGensSnap = await getDocs(allGensQuery);

        setStats({
          totalGenerations: allGensSnap.size,
        });

        setRecentActivity(gensSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, 'analytics');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-white transition-colors">{t('analytics.title')}</h1>
        <p className="text-zinc-600 dark:text-zinc-400 mt-2 transition-colors">{t('analytics.subtitle')}</p>
      </div>

      <AdBanner placement="analytics" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard label={t('admin.stats.generations')} value={loading ? '...' : stats.totalGenerations} icon={Sparkles} />
      </div>

      <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors">
        <h2 className="text-xl font-bold text-zinc-900 dark:text-white mb-6 transition-colors">{t('analytics.recentActivity')}</h2>
        <div className="space-y-4">
          {loading ? (
            <p className="text-zinc-500 dark:text-zinc-400">{t('admin.loading') || 'Loading...'}</p>
          ) : recentActivity.length === 0 ? (
            <p className="text-zinc-500 dark:text-zinc-400">{t('admin.noData') || 'No activity yet.'}</p>
          ) : (
            recentActivity.map((activity, i) => (
              <div key={i} className="flex items-center justify-between py-3 border-b border-zinc-100 dark:border-zinc-800 last:border-0 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center transition-colors">
                    <Zap className="w-5 h-5 text-zinc-400 dark:text-zinc-500" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-zinc-900 dark:text-white transition-colors capitalize">
                      {activity.type === 'haircut' ? t('nav.haircut') : activity.type === 'outfit' ? t('nav.outfit') : activity.type}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 transition-colors">
                      {activity.createdAt?.toDate ? activity.createdAt.toDate().toLocaleDateString() : ''}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-medium text-zinc-400 dark:text-zinc-500 transition-colors">{t('analytics.success')}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, icon: Icon }: any) => (
  <div className="bg-white dark:bg-zinc-900 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors">
    <div className="flex items-center justify-between mb-4">
      <div className="w-10 h-10 bg-zinc-100 dark:bg-zinc-800 rounded-xl flex items-center justify-center transition-colors">
        <Icon className="w-5 h-5 text-zinc-900 dark:text-white" />
      </div>
    </div>
    <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium transition-colors">{label}</p>
    <p className="text-2xl font-bold text-zinc-900 dark:text-white mt-1 transition-colors">{value}</p>
  </div>
);

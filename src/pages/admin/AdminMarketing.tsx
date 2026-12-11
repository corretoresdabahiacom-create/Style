import React, { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { collection, addDoc, getDocs, deleteDoc, doc, query, orderBy } from 'firebase/firestore';
import { Megaphone, Plus, Trash2, Image as ImageIcon, Layout, Video } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../../contexts/LanguageContext';
import { AdBanner } from '../../components/AdBanner';

interface Ad {
  id: string;
  type: 'image' | 'banner' | 'video';
  url: string;
  link: string;
  title: string;
  placement: string;
  createdAt: any;
}

export const AdminMarketing = () => {
  const { t } = useLanguage();
  const [ads, setAds] = useState<Ad[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newAd, setNewAd] = useState({
    type: 'image' as const,
    url: '',
    link: '',
    title: '',
    placement: 'all' as const
  });

  const fetchAds = async () => {
    try {
      const snap = await getDocs(query(collection(db, 'marketing'), orderBy('createdAt', 'desc')));
      setAds(snap.docs.map(d => ({ id: d.id, ...d.data() } as Ad)));
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, 'marketing');
    }
  };

  useEffect(() => {
    fetchAds();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'marketing'), {
        ...newAd,
        createdAt: new Date()
      });
      setIsAdding(false);
      setNewAd({ type: 'image', url: '', link: '', title: '', placement: 'all' });
      fetchAds();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'marketing');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'marketing', id));
      fetchAds();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'marketing');
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black text-zinc-900 tracking-tight">{t('admin.marketing.title')}</h1>
          <p className="text-zinc-500 font-medium">{t('admin.marketing.subtitle')}</p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="px-6 py-3 bg-zinc-900 text-white rounded-2xl font-bold hover:bg-zinc-800 transition-all flex items-center gap-2 shadow-lg shadow-zinc-200"
        >
          <Plus size={20} /> {t('admin.marketing.addAd')}
        </button>
      </div>

      <AdBanner placement="admin_marketing" />

      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white p-8 rounded-[2.5rem] border border-zinc-200 shadow-xl"
          >
            <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-black text-zinc-900 uppercase tracking-wider">{t('admin.marketing.adType')}</label>
                <select
                  value={newAd.type}
                  onChange={(e) => setNewAd({ ...newAd, type: e.target.value as any })}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none font-bold"
                >
                  <option value="image">{t('admin.marketing.adImage')}</option>
                  <option value="banner">{t('admin.marketing.adBanner')}</option>
                  <option value="video">{t('admin.marketing.adVideo')}</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-black text-zinc-900 uppercase tracking-wider">{t('admin.marketing.titleLabel')}</label>
                <input
                  type="text"
                  required
                  value={newAd.title}
                  onChange={(e) => setNewAd({ ...newAd, title: e.target.value })}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none font-bold"
                  placeholder={t('admin.marketing.titlePlaceholder')}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-black text-zinc-900 uppercase tracking-wider">{t('admin.marketing.mediaUrl')}</label>
                <input
                  type="url"
                  required
                  value={newAd.url}
                  onChange={(e) => setNewAd({ ...newAd, url: e.target.value })}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none font-bold"
                  placeholder={t('admin.marketing.mediaUrlPlaceholder')}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-black text-zinc-900 uppercase tracking-wider">{t('admin.marketing.targetLink')}</label>
                <input
                  type="url"
                  required
                  value={newAd.link}
                  onChange={(e) => setNewAd({ ...newAd, link: e.target.value })}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none font-bold"
                  placeholder={t('admin.marketing.targetLinkPlaceholder')}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-black text-zinc-900 uppercase tracking-wider">{t('admin.marketing.placement')}</label>
                <select
                  value={newAd.placement}
                  onChange={(e) => setNewAd({ ...newAd, placement: e.target.value as any })}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none font-bold"
                >
                  <option value="all">{t('admin.marketing.placement.all')}</option>
                  <option value="haircut">{t('admin.marketing.placement.haircut')}</option>
                  <option value="outfit">{t('admin.marketing.placement.outfit')}</option>
                  <option value="dashboard">{t('admin.marketing.placement.dashboard')}</option>
                  <option value="nexus">{t('admin.marketing.placement.nexus')}</option>
                  <option value="grooming">{t('admin.marketing.placement.grooming')}</option>
                  <option value="art-direction">{t('admin.marketing.placement.art-direction')}</option>
                  <option value="analytics">{t('admin.marketing.placement.analytics')}</option>
                  <option value="billing">{t('admin.marketing.placement.billing')}</option>
                  <option value="checkout">{t('admin.marketing.placement.checkout')}</option>
                  <option value="feeds">{t('admin.marketing.placement.feeds')}</option>
                  <option value="generation">{t('admin.marketing.placement.generation')}</option>
                  <option value="results">{t('admin.marketing.placement.results')}</option>
                  <option value="tools">{t('admin.marketing.placement.tools')}</option>
                  <option value="settings">{t('admin.marketing.placement.settings')}</option>
                  <option value="admin">{t('admin.marketing.placement.admin')}</option>
                </select>
              </div>
              <div className="md:col-span-2 flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-6 py-3 bg-zinc-100 text-zinc-600 rounded-xl font-bold hover:bg-zinc-200 transition-all"
                >
                  {t('admin.settings.reset')}
                </button>
                <button
                  type="submit"
                  className="px-8 py-3 bg-zinc-900 text-white rounded-xl font-bold hover:bg-zinc-800 transition-all shadow-lg shadow-zinc-200"
                >
                  {t('admin.settings.save')}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {ads.map((ad) => (
          <motion.div
            layout
            key={ad.id}
            className="bg-white rounded-[2.5rem] border border-zinc-200 overflow-hidden shadow-sm group hover:shadow-xl transition-all"
          >
            <div className="aspect-video bg-zinc-100 relative overflow-hidden">
              {ad.type === 'video' ? (
                <div className="w-full h-full flex items-center justify-center bg-zinc-900">
                  <Video className="text-white w-12 h-12 opacity-50" />
                </div>
              ) : (
                <img src={ad.url} alt={ad.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              )}
              <div className="absolute top-4 right-4 flex gap-2">
                <button
                  onClick={() => handleDelete(ad.id)}
                  className="p-2 bg-white/90 backdrop-blur-sm text-red-500 rounded-xl shadow-lg hover:bg-red-50 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
              <div className="absolute bottom-4 left-4 flex gap-2">
                <span className="px-3 py-1 bg-zinc-900/80 backdrop-blur-sm text-white text-[10px] font-black uppercase rounded-lg">
                  {t('admin.marketing.ad' + ad.type.charAt(0).toUpperCase() + ad.type.slice(1))}
                </span>
                <span className="px-3 py-1 bg-emerald-500/80 backdrop-blur-sm text-white text-[10px] font-black uppercase rounded-lg">
                  {t('admin.marketing.placement.' + ad.placement)}
                </span>
              </div>
            </div>
            <div className="p-6 space-y-2">
              <h3 className="font-black text-zinc-900">{ad.title}</h3>
              <p className="text-xs text-zinc-500 truncate">{ad.link}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Settings, Palette, RefreshCcw, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../../contexts/LanguageContext';
import { AdBanner } from '../../components/AdBanner';

export const AdminSettings = () => {
  const { t } = useLanguage();
  const [config, setConfig] = useState({
    primaryColor: '#10b981',
    secondaryColor: '#064e3b',
    appName: 'Style AI',
    allowPublicGens: true
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const docRef = doc(db, 'settings', 'general');
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          setConfig(snap.data() as any);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, 'settings/general');
      } finally {
        setLoading(false);
      }
    };
    fetchConfig();
  }, []);

  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = async () => {
    try {
      await setDoc(doc(db, 'settings', 'general'), config);
      // In a real app, we'd update a global CSS variable or context here
      document.documentElement.style.setProperty('--primary-color', config.primaryColor);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/general');
    }
  };

  const handleReset = () => {
    setConfig({
      primaryColor: '#10b981',
      secondaryColor: '#064e3b',
      appName: 'Style AI',
      allowPublicGens: true
    });
  };

  return (
    <div className="space-y-10">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-black text-zinc-900 tracking-tight">{t('admin.settings.title')}</h1>
          <p className="text-zinc-500 font-medium">{t('admin.settings.subtitle')}</p>
        </div>
        <AnimatePresence>
          {saveSuccess && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-xl text-sm font-bold border border-emerald-200"
            >
              {t('admin.settings.saveSuccess')}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AdBanner placement="admin_settings" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-[2.5rem] border border-zinc-200 shadow-sm space-y-8">
          <div className="flex items-center gap-3">
            <Palette className="text-zinc-900" />
            <h2 className="text-xl font-black text-zinc-900">{t('admin.settings.themeColor')}</h2>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-black text-zinc-900 uppercase tracking-wider">{t('admin.settings.appName')}</label>
              <input
                type="text"
                value={config.appName}
                onChange={(e) => setConfig({ ...config, appName: e.target.value })}
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none font-bold"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-black text-zinc-900 uppercase tracking-wider">{t('admin.settings.primaryColor')}</label>
              <div className="flex gap-4">
                <input
                  type="color"
                  value={config.primaryColor}
                  onChange={(e) => setConfig({ ...config, primaryColor: e.target.value })}
                  className="w-12 h-12 rounded-xl cursor-pointer border-none"
                />
                <input
                  type="text"
                  value={config.primaryColor}
                  onChange={(e) => setConfig({ ...config, primaryColor: e.target.value })}
                  className="flex-1 px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none font-mono font-bold"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-black text-zinc-900 uppercase tracking-wider">{t('admin.settings.secondaryColor')}</label>
              <div className="flex gap-4">
                <input
                  type="color"
                  value={config.secondaryColor}
                  onChange={(e) => setConfig({ ...config, secondaryColor: e.target.value })}
                  className="w-12 h-12 rounded-xl cursor-pointer border-none"
                />
                <input
                  type="text"
                  value={config.secondaryColor}
                  onChange={(e) => setConfig({ ...config, secondaryColor: e.target.value })}
                  className="flex-1 px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none font-mono font-bold"
                />
              </div>
            </div>
          </div>

          <div className="pt-6 flex gap-3">
            <button
              onClick={handleReset}
              className="flex-1 px-6 py-4 bg-zinc-100 text-zinc-600 rounded-2xl font-bold hover:bg-zinc-200 transition-all flex items-center justify-center gap-2"
            >
              <RefreshCcw size={20} /> {t('admin.settings.reset')}
            </button>
            <button
              onClick={handleSave}
              className="flex-[2] px-6 py-4 bg-zinc-900 text-white rounded-2xl font-bold hover:bg-zinc-800 transition-all flex items-center justify-center gap-2 shadow-lg shadow-zinc-200"
            >
              <Save size={20} /> {t('admin.settings.save')}
            </button>
          </div>
        </div>

        <div className="bg-zinc-900 p-8 rounded-[2.5rem] border border-zinc-800 shadow-xl flex flex-col justify-center items-center text-center space-y-6">
          <div className="w-20 h-20 rounded-3xl flex items-center justify-center shadow-2xl" style={{ backgroundColor: config.primaryColor }}>
            <Settings className="text-white w-10 h-10" />
          </div>
          <div>
            <h3 className="text-2xl font-black text-white">{t('admin.settings.preview.title')}</h3>
            <p className="text-zinc-400 mt-2">{t('admin.settings.preview.desc')}</p>
          </div>
          <div className="flex gap-2">
            <div className="w-8 h-8 rounded-full border-2 border-white/20" style={{ backgroundColor: config.primaryColor }} />
            <div className="w-8 h-8 rounded-full border-2 border-white/20" style={{ backgroundColor: config.secondaryColor }} />
          </div>
        </div>
      </div>
    </div>
  );
};

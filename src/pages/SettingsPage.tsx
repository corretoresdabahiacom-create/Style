import React from 'react';
import { User, Shield, Bell, Globe } from 'lucide-react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '../firebase';
import { useLanguage } from '../contexts/LanguageContext';
import { AdBanner } from '../components/AdBanner';

export const SettingsPage = () => {
  const [user] = useAuthState(auth);
  const { t } = useLanguage();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-white transition-colors">{t('settings.title')}</h1>
        <p className="text-zinc-600 dark:text-zinc-400 mt-2 transition-colors">{t('settings.subtitle')}</p>
      </div>

      <AdBanner placement="settings" />

      <div className="bg-white dark:bg-zinc-900 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 shadow-sm divide-y divide-zinc-100 dark:divide-zinc-800 transition-colors">
        <div className="p-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-zinc-100 dark:bg-zinc-800 rounded-2xl flex items-center justify-center transition-colors">
              <User className="w-6 h-6 text-zinc-900 dark:text-white" />
            </div>
            <div>
              <p className="font-bold text-zinc-900 dark:text-white transition-colors">{t('settings.profile')}</p>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 transition-colors">{user?.email}</p>
            </div>
          </div>
          <button className="px-4 py-2 text-sm font-bold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors">{t('settings.edit')}</button>
        </div>

        <div className="p-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-zinc-100 dark:bg-zinc-800 rounded-2xl flex items-center justify-center transition-colors">
              <Shield className="w-6 h-6 text-zinc-900 dark:text-white" />
            </div>
            <div>
              <p className="font-bold text-zinc-900 dark:text-white transition-colors">{t('settings.privacy')}</p>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 transition-colors">{t('settings.privacyDesc')}</p>
            </div>
          </div>
          <button className="px-4 py-2 text-sm font-bold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors">{t('settings.configure')}</button>
        </div>

        <div className="p-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-zinc-100 dark:bg-zinc-800 rounded-2xl flex items-center justify-center transition-colors">
              <Bell className="w-6 h-6 text-zinc-900 dark:text-white" />
            </div>
            <div>
              <p className="font-bold text-zinc-900 dark:text-white transition-colors">{t('settings.notifications')}</p>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 transition-colors">{t('settings.notificationsDesc')}</p>
            </div>
          </div>
          <button className="px-4 py-2 text-sm font-bold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors">{t('settings.configure')}</button>
        </div>
      </div>
    </div>
  );
};

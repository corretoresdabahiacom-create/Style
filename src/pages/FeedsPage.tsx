import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { StyleFeed } from '../components/StyleFeed';
import { AdBanner } from '../components/AdBanner';

export const FeedsPage = () => {
  const { t } = useLanguage();

  return (
    <div className="space-y-10 pb-20">
      <div className="space-y-2">
        <h1 className="text-4xl font-black text-zinc-900 dark:text-white tracking-tight">
          {t('nav.feeds') || 'Feed Global'}
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 text-lg font-medium">
          {t('viral.feed.subtitle') || 'Inspire-se com as criações da comunidade ao redor do mundo.'}
        </p>
      </div>

      <AdBanner placement="feeds" />

      <StyleFeed />
    </div>
  );
};

import React from 'react';
import { Navbar } from '../components/Navbar';
import { Hero, Features, Pricing, ValueProposition, NeuroSection, FeatureShowcase, VideoShowcase, HowItWorks } from '../components/LandingSections';
import { AdBanner } from '../components/AdBanner';
import { useLanguage } from '../contexts/LanguageContext';
import { LazySection } from '../components/LazySection';

import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '../firebase';
import { Navigate } from 'react-router-dom';

export const LandingPage = () => {
  const [user] = useAuthState(auth);
  const { t } = useLanguage();

  if (user) return <Navigate to="/dashboard" />;

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 transition-colors duration-300">
      <Navbar />
      <Hero />
      <div className="max-w-5xl mx-auto px-4">
        <AdBanner placement="all" />
      </div>
      
      <LazySection>
        <HowItWorks />
      </LazySection>
      
      <LazySection>
        <ValueProposition />
      </LazySection>
      
      <LazySection>
        <NeuroSection />
      </LazySection>
      
      <LazySection>
        <FeatureShowcase />
      </LazySection>
      
      <LazySection>
        <VideoShowcase />
      </LazySection>
      
      <LazySection>
        <Features />
      </LazySection>
      
      <LazySection>
        <Pricing />
      </LazySection>
      
      <footer className="py-12 border-t border-zinc-200 text-center text-zinc-500 text-sm">
        &copy; 2100 Style AI. {t('footer.rights')} {t('footer.privacyFirst')}
      </footer>
    </div>
  );
};

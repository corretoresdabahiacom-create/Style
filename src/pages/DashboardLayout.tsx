import React, { useEffect, useState } from 'react';
import { LegalFooter } from '../components/LegalFooter';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { AdBanner } from '../components/AdBanner';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export const DashboardLayout = () => {
  const [user, loading] = useAuthState(auth);
  const location = useLocation();
  const { t } = useLanguage();
  const [settings, setSettings] = useState({
    primaryColor: '#10b981',
    secondaryColor: '#064e3b',
    borderRadius: 24
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const docRef = doc(db, 'settings', 'general');
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          setSettings(snap.data() as any);
        }
      } catch (err) {
        console.error('Error fetching settings:', err);
      }
    };
    fetchSettings();
  }, []);

  useEffect(() => {
    // Apply theme settings to document root
    const root = document.documentElement;
    root.style.setProperty('--primary-color', settings.primaryColor);
    root.style.setProperty('--secondary-color', settings.secondaryColor);
    root.style.setProperty('--border-radius', `${settings.borderRadius}px`);
  }, [settings]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50">
      <div className="w-12 h-12 border-4 border-zinc-900 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!user) return <Navigate to="/" />;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col transition-colors duration-300">
      <Navbar />
      <div className="flex flex-1 pt-16">
        <Sidebar />
        <main className="flex-1 p-4 md:p-10 overflow-y-auto">
          <div className="max-w-5xl mx-auto relative animate-fade-in">
            {location.pathname !== '/dashboard' && location.pathname !== '/' && (
              <button 
                onClick={() => window.history.back()}
                className="mb-6 flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white font-bold transition-all hover:-translate-x-0.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                {t ? t('auth.back') : 'Voltar'}
              </button>
            )}
            <Outlet />
            <AdBanner placement={location.pathname.replace('/', '') as any || 'dashboard'} className="mt-10" />
            <LegalFooter className="mt-16" />
          </div>
        </main>
      </div>
    </div>
  );
};

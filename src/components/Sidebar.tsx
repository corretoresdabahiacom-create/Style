import React from 'react';
import { useIsAdmin } from '../hooks/useIsAdmin';
import { NavLink } from 'react-router-dom';
import { LogIn, UserPlus, LogOut, Shield, Settings, CreditCard, BarChart3, Wand2, Orbit, Shirt, Scissors, LayoutDashboard, Sun, Moon, Layers, Globe, Sparkles, Calendar } from 'lucide-react';
import { cn } from '../utils';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, signOutUser } from '../firebase';

export const Sidebar = () => {
  const { language, setLanguage, t } = useLanguage();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const [user] = useAuthState(auth);
  // Só esconde/mostra o menu; o acesso real é conferido pelas regras do Firestore.
  const { isAdmin } = useIsAdmin();

  const menuItems = [
    { icon: Scissors, label: t('nav.haircut'), path: '/haircut' },
    { icon: Shirt, label: t('nav.outfit'), path: '/outfit' },
    { icon: Sparkles, label: t('nav.fullStyle'), path: '/closet' },
    { icon: Orbit, label: t('nav.nexus'), path: '/nexus' },
    { icon: Scissors, label: t('nav.grooming'), path: '/grooming' },
    { icon: Layers, label: t('nav.artDirection'), path: '/art-direction' },
    { icon: Calendar, label: t('nav.booking'), path: '/booking' },
    { icon: Globe, label: t('nav.feeds'), path: '/feeds' },
    { icon: CreditCard, label: t('nav.billing'), path: '/billing' },
  ];

  if (user) {
    menuItems.unshift({ icon: LayoutDashboard, label: t('nav.dashboard'), path: '/dashboard' });
  } else {
    menuItems.unshift({ icon: LogIn, label: t('nav.login'), path: '/login' });
    menuItems.unshift({ icon: UserPlus, label: t('nav.signup'), path: '/signup' });
  }

  if (isAdmin) {
    menuItems.push({ icon: Shield, label: t('nav.admin'), path: '/admin' });
  }

  return (
    <aside className="w-64 border-r border-zinc-200 dark:border-zinc-800 h-screen sticky top-0 bg-white dark:bg-zinc-900 hidden md:flex flex-col transition-colors duration-300">
      <div className="p-6 flex-1 overflow-y-auto">
        <div className="space-y-1">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all",
                isActive 
                  ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-sm" 
                  : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </NavLink>
          ))}
        </div>
      </div>

      <div className="p-6 border-t border-zinc-100 dark:border-zinc-800 space-y-4">
        <button 
          onClick={toggleDarkMode}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        >
          {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          {isDarkMode ? t('nav.theme.light') : t('nav.theme.dark')}
        </button>

        <button 
          onClick={signOutUser}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          {t('nav.logout')}
        </button>
      </div>
    </aside>
  );
};

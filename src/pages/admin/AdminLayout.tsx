import React, { useState } from 'react';
import { useIsAdmin } from '../../hooks/useIsAdmin';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Megaphone, 
  CircleDollarSign, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  LogOut,
  ShieldCheck,
  Menu,
  X,
  Sun,
  Moon,
  User,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useTheme } from '../../contexts/ThemeContext';
import { auth } from '../../firebase';
import { AdBanner } from '../../components/AdBanner';

export const AdminLayout = () => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { t } = useLanguage();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  // O papel vem da custom claim `admin` (gravada só no servidor). Esta checagem
  // apenas decide o que mostrar; as regras do Firestore negam os dados a quem
  // não tem a claim, mesmo que alguém force a abertura desta tela.
  const { isAdmin, checking } = useIsAdmin();

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="w-8 h-8 border-4 border-zinc-900 dark:border-white border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 p-4 transition-colors duration-300">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto">
            <ShieldCheck className="text-red-600 w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-zinc-900 dark:text-white">{t('admin.accessDenied')}</h1>
          <p className="text-zinc-500 dark:text-zinc-400">{t('admin.accessDeniedDesc')}</p>
          <button 
            onClick={() => navigate('/login')}
            className="px-6 py-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl font-bold hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all"
          >
            {t('auth.back')}
          </button>
        </div>
      </div>
    );
  }

  const menuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: t('nav.admin.dashboard'), path: '/admin' },
    { id: 'users', icon: User, label: t('nav.admin.users'), path: '/admin/users' },
    { id: 'subscriptions', icon: ShieldCheck, label: t('nav.admin.subscriptions'), path: '/admin/subscriptions' },
    { id: 'marketing', icon: Megaphone, label: t('nav.admin.marketing'), path: '/admin/marketing' },
    { id: 'finance', icon: CircleDollarSign, label: t('nav.admin.finance'), path: '/admin/finance' },
    { id: 'settings', icon: Settings, label: t('nav.admin.settings'), path: '/admin/settings' },
    { id: 'backToApp', icon: ArrowLeft, label: t('nav.backToApp'), path: '/dashboard' },
  ];

  const SidebarContent = ({ mobile = false }) => (
    <>
      <div className="p-6 flex items-center justify-between">
        <AnimatePresence mode="wait">
          {(isExpanded || mobile) && (
            <motion.span
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="text-xl font-black tracking-tighter text-zinc-900 dark:text-white"
            >
              STYLE AI <span className="text-emerald-500">ADMIN</span>
            </motion.span>
          )}
        </AnimatePresence>
        {!mobile && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors text-zinc-500"
          >
            {isExpanded ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
          </button>
        )}
        {mobile && (
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors text-zinc-500"
          >
            <X size={24} />
          </button>
        )}
      </div>

      <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path || (item.id === 'dashboard' && location.pathname === '/admin');
          return (
            <Link
              key={item.id}
              to={item.path}
              onClick={() => mobile && setIsMobileMenuOpen(false)}
              className={`flex items-center gap-4 p-3 rounded-xl transition-all group ${
                isActive 
                  ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-lg shadow-zinc-200 dark:shadow-none' 
                  : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <item.icon size={22} className={isActive ? 'text-emerald-400' : ''} />
              <AnimatePresence mode="wait">
                {(isExpanded || mobile) && (
                  <motion.span
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="font-bold whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-zinc-100 dark:border-zinc-800 space-y-2">
        <button
          onClick={toggleDarkMode}
          className="w-full flex items-center gap-4 p-3 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-all font-bold"
        >
          {isDarkMode ? <Sun size={22} /> : <Moon size={22} />}
          {(isExpanded || mobile) && <span>{isDarkMode ? t('nav.theme.light') : t('nav.theme.dark')}</span>}
        </button>
        <button
          onClick={() => auth.signOut()}
          className="w-full flex items-center gap-4 p-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all font-bold"
        >
          <LogOut size={22} />
          {(isExpanded || mobile) && <span>{t('nav.logout')}</span>}
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col md:flex-row transition-colors duration-300">
      {/* Mobile Header */}
      <header className="md:hidden bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 p-4 flex items-center justify-between sticky top-0 z-50 transition-colors">
        <span className="text-xl font-black tracking-tighter text-zinc-900 dark:text-white">
          STYLE<span className="text-emerald-500">ADMIN</span>
        </span>
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors text-zinc-500"
        >
          <Menu size={24} />
        </button>
      </header>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] md:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-72 bg-white dark:bg-zinc-900 z-[70] md:hidden flex flex-col transition-colors"
            >
              <SidebarContent mobile />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isExpanded ? 280 : 80 }}
        className="hidden md:flex bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 flex-col sticky top-0 h-screen z-50 transition-colors"
      >
        <SidebarContent />
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          {/* Header Return Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 border-b border-zinc-200 dark:border-zinc-800 pb-6">
            <div>
              <h1 className="text-2xl font-black text-zinc-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="text-emerald-500 w-7 h-7 animate-pulse" />
                <span>STYLE AI ADMIN</span>
              </h1>
              <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest mt-1">
                {t('nav.admin.dashboard') || 'Painel do Administrador'}
              </p>
            </div>
            <Link
              to="/dashboard"
              className="w-full sm:w-auto px-5 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t('nav.backToApp')}</span>
            </Link>
          </div>

          {location.pathname !== '/admin' && (
            <button 
              onClick={() => window.history.back()}
              className="mb-6 flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white font-bold transition-all hover:-translate-x-0.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              {t ? t('auth.back') : 'Voltar'}
            </button>
          )}
          <Outlet />
          <AdBanner placement="admin" className="mt-10" />
        </div>
      </main>
    </div>
  );
};

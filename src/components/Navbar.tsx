import React, { useState, useEffect } from 'react';
import { useIsAdmin } from '../hooks/useIsAdmin';
import { Link, NavLink } from 'react-router-dom';
import { Sparkles, User, LogOut, Menu, X, LayoutDashboard, Scissors, Shirt, Orbit, Wand2, BarChart3, CreditCard, Settings, Shield, Sun, Moon, Languages, Layers, Calendar, Bell, BellRing } from 'lucide-react';
import { auth, logout, db } from '../firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { motion, AnimatePresence } from 'motion/react';

export const Navbar = () => {
  const [user] = useAuthState(auth);
  const { language, setLanguage, t } = useLanguage();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      return;
    }
    const q = query(
      collection(db, 'bookings'),
      where('userId', '==', user.uid)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const alerts: any[] = [];
      const now = new Date();
      snapshot.forEach((docSnap) => {
        const b = { id: docSnap.id, ...docSnap.data() } as any;
        if (b.status === 'cancelled') return;
        try {
          const [year, month, day] = b.bookingDate.split('-').map(Number);
          const [hour, min] = b.timeSlot.split(':').map(Number);
          const eventTime = new Date(year, month - 1, day, hour, min);
          const diffMs = eventTime.getTime() - now.getTime();
          
          if (diffMs > 0) {
            const diffHours = diffMs / (1000 * 60 * 60);
            if (diffHours <= 2) {
              alerts.push({
                id: `${b.id}-2h`,
                type: 'two-hours',
                message: language === 'pt' 
                  ? `Seu agendamento de "${b.service}" é hoje às ${b.timeSlot}! (menos de 2h)`
                  : `Your "${b.service}" appointment is today at ${b.timeSlot}! (under 2h)`
              });
            } else if (diffHours <= 24) {
              alerts.push({
                id: `${b.id}-1d`,
                type: 'one-day',
                message: language === 'pt'
                  ? `Seu agendamento de "${b.service}" é amanhã às ${b.timeSlot}!`
                  : `Your "${b.service}" appointment is tomorrow at ${b.timeSlot}!`
              });
            }
          }
        } catch (e) {
          console.error(e);
        }
      });
      setNotifications(alerts);
    }, (err) => {
      console.error("Notifications fetch error:", err);
    });
    return () => unsubscribe();
  }, [user, language]);

  // Só esconde/mostra o menu; o acesso real é conferido pelas regras do Firestore.
  const { isAdmin } = useIsAdmin();

  const menuItems = [
    { icon: LayoutDashboard, label: t('nav.dashboard'), path: '/dashboard' },
    { icon: Scissors, label: t('nav.haircut'), path: '/haircut' },
    { icon: Shirt, label: t('nav.outfit'), path: '/outfit' },
    { icon: Orbit, label: t('nav.nexus'), path: '/nexus' },
    { icon: Calendar, label: t('nav.booking'), path: '/booking' },
    { icon: Scissors, label: t('nav.grooming'), path: '/grooming' },
    { icon: Layers, label: t('nav.artDirection'), path: '/art-direction' },
    { icon: CreditCard, label: t('nav.billing'), path: '/billing' },
  ];

  if (isAdmin) {
    menuItems.push({ icon: Shield, label: t('nav.admin'), path: '/admin' });
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-zinc-900 dark:bg-white rounded-lg flex items-center justify-center transition-colors">
              <Sparkles className="text-white dark:text-zinc-900 w-5 h-5" />
            </div>
            <span className="font-bold text-xl tracking-tight text-zinc-900 dark:text-white transition-colors">Style AI</span>
          </Link>

          <div className="flex items-center gap-2 md:gap-4">
            {/* Language Switcher */}
            <div className="flex items-center bg-zinc-100 dark:bg-zinc-800 rounded-full p-1 transition-colors">
              <button 
                onClick={() => setLanguage('pt')}
                className={`px-2 md:px-3 py-1 rounded-full text-[10px] font-black transition-all ${language === 'pt' ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'}`}
              >
                PT
              </button>
              <button 
                onClick={() => setLanguage('en')}
                className={`px-2 md:px-3 py-1 rounded-full text-[10px] font-black transition-all ${language === 'en' ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'}`}
              >
                EN
              </button>
            </div>

            {/* Theme Toggle */}
            <button 
              onClick={toggleDarkMode}
              className="p-2 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all"
              title={isDarkMode ? t('nav.theme.light') : t('nav.theme.dark')}
            >
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-6">
              {user ? (
                <div className="flex items-center gap-6">
                  {menuItems.slice(0, 5).map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={({ isActive }) => `
                        relative text-sm font-bold transition-colors py-2
                        ${isActive ? 'text-zinc-900 dark:text-white' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'}
                      `}
                    >
                      {({ isActive }) => (
                        <>
                          {item.label}
                          {isActive && (
                            <motion.div
                              layoutId="activeNav"
                              className="absolute -bottom-1 left-0 right-0 h-0.5 bg-zinc-900 dark:bg-white rounded-full"
                              transition={{ type: "spring", stiffness: 380, damping: 30 }}
                            />
                          )}
                        </>
                      )}
                    </NavLink>
                  ))}
                  
                  <div className="flex items-center gap-4 ml-2 border-l border-zinc-200 dark:border-zinc-800 pl-6">
                    {/* Notification Bell */}
                    <div className="relative">
                      <button 
                        onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                        className="p-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all relative"
                        title={language === 'pt' ? 'Notificações' : 'Notifications'}
                      >
                        {notifications.length > 0 ? (
                          <>
                            <BellRing className="w-5 h-5 text-amber-500 animate-bounce" />
                            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
                          </>
                        ) : (
                          <Bell className="w-5 h-5" />
                        )}
                      </button>
                      
                      <AnimatePresence>
                        {isNotificationsOpen && (
                          <motion.div 
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="absolute right-0 mt-2 w-80 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl p-4 z-50 text-left transition-colors"
                          >
                            <h3 className="text-sm font-black text-zinc-900 dark:text-white mb-3">
                              {language === 'pt' ? 'Lembretes de Agendamento' : 'Appointment Reminders'}
                            </h3>
                            {notifications.length === 0 ? (
                              <p className="text-xs text-zinc-400 dark:text-zinc-500 py-4 text-center">
                                {language === 'pt' ? 'Nenhum alerta ativo no momento.' : 'No active alerts.'}
                              </p>
                            ) : (
                              <div className="space-y-2 max-h-60 overflow-y-auto">
                                {notifications.map((notif, index) => (
                                  <div 
                                    key={index}
                                    className={`p-2.5 rounded-xl text-xs font-bold border transition-colors ${
                                      notif.type === 'two-hours'
                                        ? 'bg-red-50 dark:bg-red-950/20 text-red-800 dark:text-red-400 border-red-100 dark:border-red-900/30'
                                        : 'bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-400 border-amber-100 dark:border-amber-900/30'
                                    }`}
                                  >
                                    {notif.message}
                                  </div>
                                ))}
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <button 
                      onClick={logout}
                      className="p-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all"
                      title={t('nav.logout')}
                    >
                      <LogOut className="w-5 h-5" />
                    </button>
                    <motion.div 
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                      className="w-8 h-8 rounded-full bg-zinc-200 dark:bg-zinc-700 overflow-hidden border border-zinc-300 dark:border-zinc-600 transition-colors cursor-pointer"
                    >
                      {user.photoURL ? (
                        <img src={user.photoURL} alt={user.displayName || ''} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <User className="w-full h-full p-1 text-zinc-400" />
                      )}
                    </motion.div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Link 
                    to="/login"
                    className="px-4 py-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white text-sm font-medium transition-all"
                  >
                    {t('auth.login.title')}
                  </Link>
                  <Link 
                    to="/signup"
                    className="px-4 py-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl text-sm font-medium hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all"
                  >
                    {t('auth.signup.title')}
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 overflow-hidden transition-colors duration-300"
          >
            <div className="px-4 py-6 space-y-4">
              {user ? (
                <>
                  <div className="flex items-center gap-3 p-4 bg-zinc-50 dark:bg-zinc-800 rounded-2xl mb-6 transition-colors">
                    <motion.div 
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="w-12 h-12 rounded-full bg-zinc-200 dark:bg-zinc-700 overflow-hidden border border-zinc-300 dark:border-zinc-600 transition-colors"
                    >
                      {user.photoURL ? (
                        <img src={user.photoURL} alt={user.displayName || ''} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <User className="w-full h-full p-2 text-zinc-400" />
                      )}
                    </motion.div>
                    <div>
                      <p className="font-black text-zinc-900 dark:text-white">{user.displayName || t('admin.noName')}</p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">{user.email}</p>
                    </div>
                  </div>
                  
                  {/* Real-time notifications for Mobile */}
                  {notifications.length > 0 && (
                    <div className="mb-6 space-y-2 px-1">
                      <span className="block text-[10px] font-black uppercase tracking-wider text-amber-500 dark:text-amber-400">
                        {language === 'pt' ? 'Alertas de Agendamento' : 'Booking Alerts'}
                      </span>
                      {notifications.map((notif, index) => (
                        <div 
                          key={index}
                          className={`p-3 rounded-2xl text-[11px] font-bold border transition-colors leading-relaxed ${
                            notif.type === 'two-hours'
                              ? 'bg-red-50 dark:bg-red-950/20 text-red-800 dark:text-red-400 border-red-100 dark:border-red-900/30'
                              : 'bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-400 border-amber-100 dark:border-amber-900/30'
                          }`}
                        >
                          {notif.message}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    {menuItems.map((item) => (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={({ isActive }) => `
                          flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all
                          ${isActive ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900' : 'text-zinc-600 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-800'}
                        `}
                      >
                        <item.icon size={18} />
                        {item.label}
                      </NavLink>
                    ))}
                  </div>
                  <button 
                    onClick={() => {
                      logout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-3 px-4 py-4 rounded-xl text-sm font-bold text-red-600 bg-red-50 dark:bg-red-900/20 mt-4 transition-colors"
                  >
                    <LogOut size={18} />
                    {t('nav.logout')}
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-3">
                  <Link 
                    to="/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full py-4 text-center bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white rounded-2xl font-bold transition-colors"
                  >
                    {t('auth.login.title')}
                  </Link>
                  <Link 
                    to="/signup"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full py-4 text-center bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl font-bold transition-colors"
                  >
                    {t('auth.signup.title')}
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

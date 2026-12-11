import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signInWithGoogle, signInWithEmailAndPassword, auth, handleFirestoreError, OperationType, sendPasswordResetEmail, createUserWithEmailAndPassword, updateProfile } from '../firebase';
import { Mail, Lock, LogIn, Chrome, AlertCircle, KeyRound, Check, ArrowLeft, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { TermsModal } from '../components/TermsModal';

import { useLanguage } from '../contexts/LanguageContext';
import { AdBanner } from '../components/AdBanner';

export const LoginPage = () => {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    try {
      await signInWithGoogle();
      navigate('/dashboard');
    } catch (err: any) {
      setError(t('auth.login.googleError'));
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    try {
      try {
        await signInWithEmailAndPassword(auth, email, password);
      } catch (err: any) {
        // Fallback for demo user: if it doesn't exist, create it
        if (email === 'usuario@style.com' && password === 'usuario2130' && (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential')) {
          await createUserWithEmailAndPassword(auth, email, password);
          await updateProfile(auth.currentUser!, { displayName: 'Usuário Demo' });
        } else {
          throw err;
        }
      }

      if (email === 'admin@style.com' || email === 'usuario@style.com') {
        if (email === 'admin@style.com') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        setError(t('auth.login.invalidCredentials'));
      } else {
        setError(t('auth.login.genericError'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!email) {
      setError(t('auth.login.enterEmailFirst'));
      return;
    }
    setLoading(true);
    setError('');
    setMessage('');
    try {
      await sendPasswordResetEmail(auth, email);
      setMessage(t('auth.login.resetEmailSent'));
    } catch (err: any) {
      setError(t('auth.login.resetEmailError') + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen pt-10 px-4 bg-white dark:bg-zinc-950 transition-colors duration-300">
      <Link 
        to="/" 
        className="absolute top-6 left-6 flex items-center gap-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors font-bold"
      >
        <ArrowLeft className="w-5 h-5" />
        {t('auth.back')}
      </Link>
      <div className="max-w-md mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-zinc-900 p-8 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6 transition-colors"
        >
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-black text-zinc-900 dark:text-white">{t('auth.login.title')}</h1>
          <p className="text-zinc-500 dark:text-zinc-400">{t('auth.login.subtitle')}</p>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 p-4 rounded-2xl flex flex-col gap-3 text-red-700 dark:text-red-400 text-sm">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5" />
              {error}
            </div>
          </div>
        )}

        {message && (
          <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-900/30 p-4 rounded-2xl flex items-center gap-3 text-emerald-700 dark:text-emerald-400 text-sm">
            <Check className="w-5 h-5" />
            {message}
          </div>
        )}

        <form onSubmit={handleEmailLogin} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">{t('auth.login.email')}</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 w-5 h-5" />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white text-zinc-900 dark:text-white transition-colors"
                placeholder={t('auth.signup.placeholder.email')}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">{t('auth.login.password')}</label>
              <button 
                type="button"
                onClick={handleResetPassword}
                className="text-xs font-bold text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
              >
                {t('auth.login.forgotPassword')}
              </button>
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 w-5 h-5" />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white text-zinc-900 dark:text-white transition-colors"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <div className="flex items-start gap-3 py-2">
            <div className="flex items-center h-5">
              <input
                id="terms"
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="w-5 h-5 rounded border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white focus:ring-zinc-900 dark:focus:ring-white cursor-pointer bg-zinc-50 dark:bg-zinc-800"
              />
            </div>
            <label htmlFor="terms" className="text-xs text-zinc-500 dark:text-zinc-400 leading-tight cursor-pointer">
              {t('auth.terms')}{' '}
              <button 
                type="button"
                onClick={() => setIsTermsModalOpen(true)}
                className="text-zinc-900 dark:text-white font-bold hover:underline"
              >
                {t('auth.login.termsLink')}
              </button>
            </label>
          </div>

          <button 
            type="submit"
            disabled={loading || !acceptedTerms}
            className="w-full py-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? t('auth.login.loggingIn') : (
              <>
                <LogIn className="w-5 h-5" />
                {t('auth.login.button')}
              </>
            )}
          </button>
        </form>

        <div className="relative py-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-zinc-100 dark:border-zinc-800"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white dark:bg-zinc-900 px-2 text-zinc-400 dark:text-zinc-500">{t('auth.login.orContinueWith')}</span>
          </div>
        </div>

        <button 
          onClick={handleGoogleLogin}
          disabled={!acceptedTerms}
          className="w-full py-4 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Chrome className="w-5 h-5" />
          Google
        </button>

        <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
          {t('auth.login.noAccount')} <Link to="/signup" className="text-zinc-900 dark:text-white font-bold hover:underline">{t('auth.login.signUp')}</Link>
        </p>
      </motion.div>
      </div>
      
      <TermsModal 
        isOpen={isTermsModalOpen} 
        onClose={() => setIsTermsModalOpen(false)} 
      />
      <div className="max-w-md mx-auto mt-10">
        <AdBanner placement="all" />
      </div>
    </div>
  );
};

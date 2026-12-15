import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createUserWithEmailAndPassword, auth, updateProfile, db, handleFirestoreError, OperationType, sendEmailVerification, signInWithGoogle } from '../firebase';
import { doc, setDoc, updateDoc } from 'firebase/firestore';
import { buildNewUserProfile } from '../lib/newUserProfile';
import { Mail, Lock, User, Phone, UserPlus, AlertCircle, CheckCircle2, Chrome, ArrowLeft, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { TermsModal } from '../components/TermsModal';

import { useLanguage } from '../contexts/LanguageContext';
import { AdBanner } from '../components/AdBanner';

export const SignupPage = () => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    confirmEmail: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (formData.email !== formData.confirmEmail) {
      setError(t('auth.signup.error.mismatchEmail'));
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError(t('auth.signup.error.mismatchPassword'));
      return;
    }
    if (formData.password.length < 6) {
      setError(t('auth.signup.error.shortPassword'));
      return;
    }

    setLoading(true);
    try {
      console.log("Iniciando criação de conta para:", formData.email);
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;
      console.log("Usuário criado no Auth:", user.uid);

      await updateProfile(user, { displayName: formData.fullName });
      console.log("Perfil do Auth atualizado");
      
      try {
        await sendEmailVerification(user);
        console.log("E-mail de verificação enviado");
      } catch (vErr) {
        console.warn("Erro ao enviar verificação (não impeditivo):", vErr);
      }

      const profile = buildNewUserProfile({
        uid: user.uid,
        displayName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
      });

      console.log("Criando documento do usuário no Firestore...");
      try {
        try {
          await setDoc(doc(db, 'users', user.uid), profile);
        } catch {
          // O perfil já pode ter sido criado pelo AuthContext logo após o login.
          // Nesse caso só completamos nome e telefone (campos que o próprio
          // usuário pode alterar pelas regras do Firestore).
          await updateDoc(doc(db, 'users', user.uid), {
            displayName: formData.fullName,
            ...(formData.phone ? { phone: formData.phone } : {}),
          });
        }
        console.log("Documento criado com sucesso");
      } catch (fErr) {
        handleFirestoreError(fErr, OperationType.CREATE, `users/${user.uid}`);
      }
      
      setSuccess(true);
      setTimeout(() => navigate('/dashboard'), 5000);
    } catch (err: any) {
      console.error("Erro detalhado no Signup:", err);
      if (err.code === 'auth/email-already-in-use') {
        setError(t('auth.signup.error.emailInUse'));
      } else if (err.code === 'auth/weak-password') {
        setError(t('auth.signup.error.weakPassword'));
      } else if (err.code === 'auth/invalid-email') {
        setError(t('auth.signup.error.invalidEmail'));
      } else if (err.code === 'auth/operation-not-allowed') {
        setError(t('auth.signup.error.notAllowed'));
      } else if (err.message.includes('permission-denied') || err.message.includes('Missing or insufficient permissions')) {
        setError(t('auth.signup.error.permissionDenied'));
      } else {
        setError(`${t('auth.signup.error.generic')}${err.message || 'Erro desconhecido'}`);
      }
      
      // Only log to Firestore error handler if it's a Firestore error
      if (err.message.includes('firestore') || err.code?.includes('firestore')) {
        handleFirestoreError(err, OperationType.CREATE, 'users');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    try {
      await signInWithGoogle();
      navigate('/dashboard');
    } catch (err: any) {
      setError(t('auth.login.googleError'));
    }
  };

  if (success) {
    return (
      <div className="max-w-md mx-auto mt-20 text-center space-y-6 px-4">
        <motion.div 
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white dark:bg-zinc-900 p-10 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 shadow-xl transition-colors"
        >
          <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
          </div>
          <h1 className="text-3xl font-black text-zinc-900 dark:text-white mb-2">{t('auth.signup.success.title')}</h1>
          <p className="text-zinc-600 dark:text-zinc-400 mb-6">
            {t('auth.signup.success.desc')}
          </p>
          <p className="text-sm text-zinc-400 dark:text-zinc-500">{t('auth.signup.success.redirect')}</p>
        </motion.div>
      </div>
    );
  }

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
          <h1 className="text-3xl font-black text-zinc-900 dark:text-white">{t('auth.signup.title')}</h1>
          <p className="text-zinc-500 dark:text-zinc-400">{t('auth.signup.subtitle')}</p>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 p-4 rounded-2xl flex items-center gap-3 text-red-700 dark:text-red-400 text-sm">
            <AlertCircle className="w-5 h-5" />
            {error}
          </div>
        )}

        <form onSubmit={handleSignup} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">{t('auth.signup.fullName')}</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 w-5 h-5" />
              <input 
                type="text" 
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                className="w-full pl-12 pr-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white text-zinc-900 dark:text-white transition-colors"
                placeholder={t('auth.signup.placeholder.name')}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">{t('auth.signup.phone')}</label>
            <div className="relative">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 w-5 h-5" />
              <input 
                type="tel" 
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full pl-12 pr-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white text-zinc-900 dark:text-white transition-colors"
                placeholder={t('auth.signup.placeholder.phone')}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">{t('auth.signup.email')}</label>
              <input 
                type="email" 
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white text-zinc-900 dark:text-white transition-colors"
                placeholder={t('auth.signup.placeholder.email')}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">{t('auth.signup.confirmEmail')}</label>
              <input 
                type="email" 
                name="confirmEmail"
                value={formData.confirmEmail}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white text-zinc-900 dark:text-white transition-colors"
                placeholder={t('auth.signup.placeholder.email')}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">{t('auth.signup.password')}</label>
              <input 
                type="password" 
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white text-zinc-900 dark:text-white transition-colors"
                placeholder="••••••••"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">{t('auth.signup.confirmPassword')}</label>
              <input 
                type="password" 
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white text-zinc-900 dark:text-white transition-colors"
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
              {t('auth.signup.termsIRead')}{' '}
              <button 
                type="button"
                onClick={() => setIsTermsModalOpen(true)}
                className="text-zinc-900 dark:text-white font-bold hover:underline"
              >
                {t('auth.login.termsLink')}
              </button>{' '}
              {t('auth.and')}{' '}
              <Link to="/privacidade" target="_blank" className="text-zinc-900 dark:text-white font-bold hover:underline">
                {t('auth.privacyLink')}
              </Link>
            </label>
          </div>

          <button 
            type="submit"
            disabled={loading || !acceptedTerms}
            className="w-full py-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? t('auth.signup.creating') : (
              <>
                <UserPlus className="w-5 h-5" />
                {t('auth.signup.button')}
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
          onClick={handleGoogleSignup}
          disabled={!acceptedTerms}
          className="w-full py-4 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Chrome className="w-5 h-5" />
          Google
        </button>

        <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
          {t('auth.signup.alreadyHaveAccount')} <Link to="/login" className="text-zinc-900 dark:text-white font-bold hover:underline">{t('auth.signup.signIn')}</Link>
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

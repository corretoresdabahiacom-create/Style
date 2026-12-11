import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Lock, Mail, ArrowLeft } from 'lucide-react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useLanguage } from '../contexts/LanguageContext';

export const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { t } = useLanguage();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      try {
        await signInWithEmailAndPassword(auth, email, password);
      } catch (err: any) {
        // Fallback for admin user: if it doesn't exist, create it
        if (email === 'admin@style.com' && password === 'Admin2130' && (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential')) {
          await createUserWithEmailAndPassword(auth, email, password);
          await updateProfile(auth.currentUser!, { displayName: 'Admin Style AI' });
        } else {
          throw err;
        }
      }

      // Ensure user document exists in Firestore
      const currentUser = auth.currentUser;
      if (currentUser) {
        const userDocRef = doc(db, 'users', currentUser.uid);
        const userDocSnap = await getDoc(userDocRef);
        if (!userDocSnap.exists()) {
          const profile = {
            uid: currentUser.uid,
            displayName: currentUser.displayName || 'Admin Style AI',
            email: currentUser.email!,
            role: 'admin',
            credits: 999999,
            isUnlimited: true,
            status: 'active'
          };
          await setDoc(userDocRef, profile);
        }
      }

      navigate('/admin');
    } catch (err: any) {
      if (err.code === 'auth/user-not-found' && email === 'admin@style.com') {
        setError(t('admin.login.error.notFound'));
      } else {
        setError(t('admin.login.error.invalid'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <button 
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-zinc-500 hover:text-zinc-900 transition-colors text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" /> {t('auth.back')}
        </button>

        <div className="bg-white p-10 rounded-[2.5rem] border border-zinc-200 shadow-xl space-y-8">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Shield className="text-white w-8 h-8" />
            </div>
            <h1 className="text-2xl font-black text-zinc-900">{t('admin.login.title')}</h1>
            <p className="text-zinc-500 text-sm">{t('admin.login.subtitle')}</p>
            <div className="mt-2 p-3 bg-zinc-50 rounded-xl border border-zinc-100">
              <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-widest text-center">{t('admin.login.defaultCreds')}</p>
              <p className="text-xs text-zinc-600 text-center font-mono mt-1">admin@style.com / Admin2130</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">{t('auth.login.email')}</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@style.com"
                  className="w-full pl-12 pr-4 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">{t('auth.login.password')}</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-12 pr-4 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex flex-col gap-2">
                <p className="text-xs text-red-600 font-bold">{error}</p>
              </div>
            )}

            <button 
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-zinc-900 text-white rounded-2xl font-bold hover:bg-zinc-800 transition-all disabled:opacity-50"
            >
              {loading ? t('admin.login.authenticating') : t('admin.login.button')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

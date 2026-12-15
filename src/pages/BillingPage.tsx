import React from 'react';
import { CreditCard, Check } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { contactMailto } from '../legal/company';
import { AdBanner } from '../components/AdBanner';

export const BillingPage = () => {
  const { t } = useLanguage();
  const { profile } = useAuth();
  const navigate = useNavigate();
  const plans = [
    { 
      id: 'free',
      name: t('pricing.starter.title'), 
      price: t('pricing.starter.price'), 
      desc: t('pricing.starter.desc'),
      current: profile?.plan === 'free' || !profile?.plan 
    },
    { 
      id: 'pro',
      name: t('pricing.pro.title'), 
      price: t('pricing.pro.price'), 
      desc: t('pricing.pro.desc'),
      oneTimePrice: t('pricing.pro.annual'),
      renewal: t('pricing.renewal', { price: t('pricing.pro.price') }),
      current: profile?.plan === 'pro' 
    },
    { 
      id: 'business',
      name: t('pricing.business.title'), 
      price: t('pricing.business.price'), 
      desc: t('pricing.business.desc'),
      comingSoon: true,
      current: profile?.plan === 'business' 
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-white transition-colors">{t('billing.title')}</h1>
        <p className="text-zinc-600 dark:text-zinc-400 mt-2 transition-colors">{t('billing.subtitle')}</p>
      </div>

      <AdBanner placement="billing" />

      <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-zinc-100 dark:bg-zinc-800 rounded-2xl flex items-center justify-center transition-colors">
            <CreditCard className="w-6 h-6 text-zinc-900 dark:text-white" />
          </div>
          <div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium transition-colors">{t('billing.currentPlan')}</p>
            <p className="text-xl font-bold text-zinc-900 dark:text-white transition-colors">
              {profile?.plan ? t(`pricing.${profile.plan}.title`) : t('pricing.starter.title')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((p, i) => (
            <div key={i} className={`p-8 rounded-[2.5rem] border-2 flex flex-col transition-all ${p.current ? 'border-zinc-900 dark:border-white bg-zinc-50 dark:bg-zinc-800 shadow-xl' : 'border-zinc-100 dark:border-zinc-800 hover:border-zinc-200 dark:hover:border-zinc-700'}`}>
              <div className="flex-1 space-y-4">
                <div className="flex justify-between items-start">
                  <h3 className="font-black text-xl text-zinc-900 dark:text-white transition-colors">{p.name}</h3>
                  {p.comingSoon && (
                    <span className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 text-[10px] font-black uppercase tracking-wider rounded-full">
                      Em Breve
                    </span>
                  )}
                </div>
                <div className="space-y-1">
                  <p className="text-3xl font-black text-zinc-900 dark:text-white transition-colors">{p.price}</p>
                  <p className="text-sm font-bold text-zinc-500 dark:text-zinc-400 transition-colors">{t('billing.month')}</p>
                  {p.oneTimePrice && (
                    <p className="text-xs font-bold text-zinc-400 dark:text-zinc-500 mt-1">{p.oneTimePrice}</p>
                  )}
                  {p.renewal && (
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">{p.renewal}</p>
                  )}
                </div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 font-medium leading-relaxed transition-colors">{p.desc}</p>
              </div>
              <button 
                onClick={() => navigate('/checkout')}
                disabled={p.current || p.comingSoon}
                className={`w-full py-4 rounded-2xl text-sm font-black mt-8 transition-all ${p.current || p.comingSoon ? 'bg-zinc-200 dark:bg-zinc-700 text-zinc-500 dark:text-zinc-400 cursor-default' : 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-100 shadow-lg shadow-zinc-200 dark:shadow-none'}`}
              >
                {p.current ? t('billing.currentPlan') : p.comingSoon ? 'Em Breve' : t('billing.upgrade')}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors space-y-6">
        <h2 className="text-xl font-bold text-zinc-900 dark:text-white transition-colors">{t('billing.manage.title')}</h2>
        {profile?.plan === 'pro' ? (
          <a
            href={contactMailto('Cancelar assinatura Style AI')}
            className="inline-block px-6 py-3 rounded-2xl border-2 border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 font-bold text-sm hover:bg-red-50 dark:hover:bg-red-900/20"
          >
            {t('billing.cancel.button')}
          </a>
        ) : (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{t('billing.cancel.free')}</p>
        )}
        <dl className="space-y-4">
          {(['renewal', 'cancel', 'refund'] as const).map((k) => (
            <div key={k}>
              <dt className="font-bold text-zinc-900 dark:text-white text-sm">{t(`billing.faq.${k}.q`)}</dt>
              <dd className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">{t(`billing.faq.${k}.a`)}</dd>
            </div>
          ))}
        </dl>
        <Link to="/termos" className="text-sm font-bold text-zinc-900 dark:text-white underline">{t('billing.faq.terms')}</Link>
      </div>

      <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors">
        <h2 className="text-xl font-bold text-zinc-900 dark:text-white mb-6 transition-colors">{t('billing.history')}</h2>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm transition-colors">{t('billing.noInvoices')}</p>
      </div>
    </div>
  );
};

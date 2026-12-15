import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Check, CreditCard, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdBanner } from '../components/AdBanner';

export const CheckoutPage = () => {
  const { t } = useLanguage();

  // A cobrança ainda não existe: o botão fica desativado até o pagamento ser
  // integrado. O preço vem de um único lugar (src/legal/company.ts via i18n).
  const monthlyPrice = t('pricing.pro.price');

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-black text-zinc-900 dark:text-white mb-4 transition-colors">
          Finalize sua Assinatura
        </h1>
        <p className="text-lg text-zinc-600 dark:text-zinc-400 transition-colors">
          Escolha o melhor plano para você e comece a transformar seu estilo.
        </p>
      </div>

      <AdBanner placement="checkout" />

      <div className="bg-white dark:bg-zinc-900 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 shadow-xl overflow-hidden transition-colors">
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Order Summary */}
          <div className="p-8 md:p-12 bg-zinc-50 dark:bg-zinc-800/50 transition-colors">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-8 transition-colors">
              Resumo do Pedido
            </h2>
            
            <div className="space-y-6">
              <div className="flex justify-between items-center pb-6 border-b border-zinc-200 dark:border-zinc-700 transition-colors">
                <div>
                  <p className="font-bold text-zinc-900 dark:text-white transition-colors">Plano Pro</p>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 transition-colors">Acesso completo</p>
                </div>
                <p className="font-bold text-zinc-900 dark:text-white transition-colors">{monthlyPrice}/mês</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 text-zinc-600 dark:text-zinc-400 transition-colors">
                  <Check className="w-5 h-5 text-emerald-500" />
                  <span>Análise de Rosto Ilimitada</span>
                </div>
                <div className="flex items-center gap-3 text-zinc-600 dark:text-zinc-400 transition-colors">
                  <Check className="w-5 h-5 text-emerald-500" />
                  <span>Geração de Cortes Ilimitada</span>
                </div>
                <div className="flex items-center gap-3 text-zinc-600 dark:text-zinc-400 transition-colors">
                  <Check className="w-5 h-5 text-emerald-500" />
                  <span>Geração de Looks Ilimitada</span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Form */}
          <div className="p-8 md:p-12">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-8 transition-colors">
              Pagamento
            </h2>

            <div className="space-y-6">
              <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 flex items-center gap-4 transition-colors">
                <div className="w-12 h-12 bg-white dark:bg-zinc-900 rounded-lg flex items-center justify-center shadow-sm transition-colors">
                  <CreditCard className="w-6 h-6 text-zinc-900 dark:text-white" />
                </div>
                <div>
                  <p className="font-bold text-zinc-900 dark:text-white transition-colors">Cartão de Crédito</p>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 transition-colors">Em breve</p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-600 dark:text-zinc-300 space-y-2">
                <p>{t('pricing.renewal', { price: monthlyPrice })}</p>
                <p>{t('pricing.renewalAnnual', { price: t('pricing.pro.annual') })}</p>
                <p>
                  {t('billing.faq.cancel.a')} {t('billing.faq.refund.a')}{' '}
                  <Link to="/termos" target="_blank" className="font-bold underline">{t('billing.faq.terms')}</Link>
                </p>
              </div>

              <button
                disabled
                className="w-full py-4 bg-zinc-200 dark:bg-zinc-700 text-zinc-500 dark:text-zinc-400 rounded-xl font-bold cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Shield className="w-5 h-5" />
                {t('checkout.unavailable')}
              </button>

              <p className="text-center text-sm text-zinc-500 dark:text-zinc-400 transition-colors">
                {t('checkout.unavailableNote')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

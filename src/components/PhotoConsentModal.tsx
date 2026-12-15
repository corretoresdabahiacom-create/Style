import React, { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { hasPhotoConsent, savePhotoConsent } from '../legal/consent';
import { AI_PROVIDERS } from '../legal/content';

/**
 * Consentimento específico para enviar a foto do rosto (e a voz, no Nexus) aos
 * provedores de IA (LGPD art. 11, I: dado biométrico exige consentimento
 * destacado). Aparece só na primeira vez; a escolha fica no aparelho.
 *
 * Uso: const { guard, modal } = usePhotoConsent();
 *      onClick={() => guard(() => abrirSeletorDeFoto())}
 *      ... {modal}
 */
export function usePhotoConsent() {
  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState(false);
  const pending = useRef<(() => void) | null>(null);

  const guard = useCallback((action: () => void) => {
    if (hasPhotoConsent()) {
      action();
      return;
    }
    pending.current = action;
    setChecked(false);
    setOpen(true);
  }, []);

  const confirm = () => {
    savePhotoConsent();
    setOpen(false);
    const action = pending.current;
    pending.current = null;
    action?.();
  };

  const cancel = () => {
    pending.current = null;
    setOpen(false);
  };

  const modal = open ? (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" aria-labelledby="photo-consent-title" className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-[2rem] shadow-2xl p-8 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-zinc-900 dark:bg-white rounded-xl flex items-center justify-center">
            <ShieldCheck className="text-white dark:text-zinc-900 w-6 h-6" />
          </div>
          <h2 id="photo-consent-title" className="text-lg font-black text-zinc-900 dark:text-white">Antes de enviar sua foto</h2>
        </div>
        <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
          Para gerar a simulação, sua foto (e, na análise do Nexus, uma gravação curta da sua voz) é enviada a empresas de inteligência artificial fora do Brasil:
        </p>
        <ul className="text-sm text-zinc-600 dark:text-zinc-300 list-disc pl-5 space-y-1">
          {AI_PROVIDERS.map((p) => <li key={p}>{p}</li>)}
        </ul>
        <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
          Não guardamos a foto nem o áudio no nosso banco de dados. Você pode retirar este consentimento quando quiser.{' '}
          <Link to="/privacidade" target="_blank" className="font-bold text-zinc-900 dark:text-white underline">Política de Privacidade</Link>
        </p>
        <label className="flex items-start gap-3 text-sm text-zinc-700 dark:text-zinc-200 cursor-pointer">
          <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} className="mt-0.5 w-5 h-5" />
          <span>Concordo com o envio da minha foto e da minha voz a esses provedores para gerar os resultados.</span>
        </label>
        <div className="flex gap-3">
          <button onClick={cancel} className="flex-1 py-3 rounded-xl font-bold border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200">
            Agora não
          </button>
          <button onClick={confirm} disabled={!checked} className="flex-1 py-3 rounded-xl font-bold bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 disabled:opacity-50">
            Continuar
          </button>
        </div>
      </div>
    </div>
  ) : null;

  return { guard, modal };
}

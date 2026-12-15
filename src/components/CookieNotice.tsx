import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { cookieNoticeSeen, markCookieNoticeSeen } from '../legal/consent';

/**
 * Aviso de cookies. O app só usa armazenamento essencial, então o aviso é
 * informativo. Se algum rastreador (analytics, pixel) for adicionado, troque por
 * botões "Aceitar" e "Recusar" e só carregue o rastreador após o aceite.
 */
export const CookieNotice = () => {
  const [visible, setVisible] = useState(() => !cookieNoticeSeen());
  if (!visible) return null;

  return (
    <div role="dialog" aria-label="Aviso de cookies" className="fixed bottom-4 inset-x-4 md:inset-x-auto md:right-6 md:max-w-sm z-[90] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl p-5 space-y-3">
      <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
        Usamos apenas armazenamento essencial para manter seu login e suas preferências. Não usamos cookies de análise nem de publicidade.{' '}
        <Link to="/cookies" className="font-bold text-zinc-900 dark:text-white underline">Saiba mais</Link>
      </p>
      <button
        onClick={() => { markCookieNoticeSeen(); setVisible(false); }}
        className="w-full py-2.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl text-sm font-bold"
      >
        Entendi
      </button>
    </div>
  );
};

import React from 'react';
import { Link } from 'react-router-dom';
import { COMPANY } from '../legal/company';

/** Rodapé com os dados da empresa e os links legais (exigidos pelo Decreto 7.962/2013). */
export const LegalFooter = ({ className = '' }: { className?: string }) => (
  <footer className={`py-10 border-t border-zinc-200 dark:border-zinc-800 text-center text-zinc-500 dark:text-zinc-400 text-xs space-y-3 ${className}`}>
    <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 font-bold">
      <Link to="/termos" className="hover:text-zinc-900 dark:hover:text-white">Termos de Uso</Link>
      <Link to="/privacidade" className="hover:text-zinc-900 dark:hover:text-white">Política de Privacidade</Link>
      <Link to="/cookies" className="hover:text-zinc-900 dark:hover:text-white">Política de Cookies</Link>
      <a href={`mailto:${COMPANY.contactEmail}`} className="hover:text-zinc-900 dark:hover:text-white">Contato</a>
    </nav>
    <p>
      {COMPANY.appName} é um serviço de {COMPANY.legalName} · CNPJ {COMPANY.cnpj}
    </p>
    <p>
      {COMPANY.address} · {COMPANY.contactEmail}
    </p>
    <p>© {new Date().getFullYear()} {COMPANY.legalName}. Todos os direitos reservados.</p>
  </footer>
);

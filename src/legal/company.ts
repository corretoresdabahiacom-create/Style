/**
 * Dados da empresa que vende o Style AI.
 *
 * PREENCHER antes de publicar: os textos legais, o rodapé e as páginas de
 * Termos, Privacidade e Cookies usam estes valores. Enquanto estiverem entre
 * colchetes, o app mostra o marcador para ficar claro que falta o dado.
 */
export const COMPANY = {
  appName: 'Style AI',
  legalName: '[RAZÃO SOCIAL]',
  cnpj: '[CNPJ]',
  address: '[ENDEREÇO COMPLETO]',
  contactEmail: '[E-MAIL DE CONTATO]',
  dpoName: '[NOME DO ENCARREGADO DE DADOS]',
  dpoEmail: '[E-MAIL DO ENCARREGADO]',
  forumCity: '[CIDADE/UF]',
};

/** Data da versão dos textos legais (mostrada nas páginas). */
export const LEGAL_VERSION_DATE = '14/12/2026';

/** Prazo de arrependimento do CDC (art. 49) para compras pela internet. */
export const REFUND_DAYS = 7;

/** Link de e-mail de contato, usado para pedidos de cancelamento e de dados. */
export function contactMailto(subject: string) {
  return `mailto:${COMPANY.contactEmail}?subject=${encodeURIComponent(subject)}`;
}

/**
 * Preço único do plano Pro no Brasil. Os textos em português (LanguageContext),
 * a tela de pagamento e os Termos leem daqui, para não aparecerem valores diferentes.
 */
export const PRO_PRICE_BRL = {
  monthly: 'R$ 49,90',
  annual: 'R$ 499,00',
};

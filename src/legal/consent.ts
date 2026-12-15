/**
 * Escolhas de consentimento guardadas no próprio aparelho (localStorage).
 *
 * Hoje o app NÃO usa Google Analytics, Meta Pixel nem outro rastreador: só
 * armazenamento essencial (login, idioma, tema). Se algum rastreador for ligado
 * no futuro, ele deve ser carregado apenas quando `hasAnalyticsConsent()` for
 * verdadeiro, e o aviso de cookies deve ganhar a opção de aceitar ou recusar.
 */
const COOKIE_NOTICE_KEY = 'style.cookieNotice.v1';
const ANALYTICS_KEY = 'style.analyticsConsent.v1';
const PHOTO_CONSENT_KEY = 'style.photoConsent.v1';

function read(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* navegação privada sem armazenamento: o aviso volta a aparecer */
  }
}

export const cookieNoticeSeen = () => read(COOKIE_NOTICE_KEY) !== null;
export const markCookieNoticeSeen = () => write(COOKIE_NOTICE_KEY, new Date().toISOString());

export const hasAnalyticsConsent = () => read(ANALYTICS_KEY) === 'granted';

export const hasPhotoConsent = () => read(PHOTO_CONSENT_KEY) !== null;
export const savePhotoConsent = () => write(PHOTO_CONSENT_KEY, new Date().toISOString());

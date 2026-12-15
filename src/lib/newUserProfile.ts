/**
 * Perfil inicial de um usuário novo.
 *
 * Usado tanto pelo cadastro por e-mail quanto pelo login com Google, para que as
 * duas gravações iniciais tenham os mesmos valores. As regras do Firestore só
 * aceitam a criação do documento com estes limites (papel "user", sem plano pago,
 * sem créditos ilimitados), então mudar algum valor aqui exige mudar também a
 * função isValidNewProfile em firestore.rules.
 */
export const WELCOME_CREDITS = 10;
export const DAILY_CREDITS = 2;

export function localDateString(date = new Date()) {
  return date.toLocaleDateString('en-CA'); // AAAA-MM-DD no fuso do aparelho
}

export function buildNewUserProfile(params: {
  uid: string;
  email: string;
  displayName?: string | null;
  phone?: string;
}) {
  const today = localDateString();
  return {
    uid: params.uid,
    displayName: params.displayName || '',
    email: params.email,
    ...(params.phone ? { phone: params.phone } : {}),
    credits: WELCOME_CREDITS,
    dailyCredits: DAILY_CREDITS,
    inviteCredits: 0,
    shareCredits: 0,
    isUnlimited: false,
    role: 'user' as const,
    plan: 'free',
    subscriptionDate: new Date().toISOString(),
    lastDailyUpdate: today,
    lastLoginDate: today,
    streak: 1,
    lastInviteDate: '',
    lastShareDate: '',
  };
}

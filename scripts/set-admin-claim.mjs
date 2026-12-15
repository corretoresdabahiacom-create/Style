#!/usr/bin/env node
/**
 * Dá ou tira o papel de administrador de uma conta do Style AI.
 *
 * O papel fica numa "custom claim" (`admin: true`) do Firebase Auth. Só o Admin SDK,
 * rodando com uma credencial de serviço, consegue gravá-la; o app no navegador não.
 * As regras do Firestore (firestore.rules) conferem essa claim.
 *
 * Uso (no seu computador, nunca no navegador):
 *   1. No Console do Firebase > Configurações do projeto > Contas de serviço,
 *      gere uma chave privada e salve FORA do repositório.
 *   2. export GOOGLE_APPLICATION_CREDENTIALS=/caminho/da/chave.json
 *   3. npm run set-admin -- email@dominio.com          (dar acesso)
 *      npm run set-admin -- email@dominio.com --remove (tirar acesso)
 *
 * A pessoa precisa sair e entrar de novo (ou esperar até 1 hora) para o token
 * novo valer. Nunca versione a chave da conta de serviço.
 */
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { readFileSync } from 'node:fs';

const [email, flag] = process.argv.slice(2);
if (!email || (flag && flag !== '--remove')) {
  console.error('Uso: npm run set-admin -- email@dominio.com [--remove]');
  process.exit(1);
}

const config = JSON.parse(readFileSync(new URL('../firebase-applet-config.json', import.meta.url), 'utf8'));
initializeApp({ credential: applicationDefault(), projectId: config.projectId });

const auth = getAuth();
const user = await auth.getUserByEmail(email);
const claims = { ...(user.customClaims || {}) };

if (flag === '--remove') {
  delete claims.admin;
} else {
  if (!user.emailVerified) {
    console.error(`A conta ${email} ainda não confirmou o e-mail. Confirme antes de dar acesso de administrador.`);
    process.exit(1);
  }
  claims.admin = true;
}

await auth.setCustomUserClaims(user.uid, claims);
// Derruba as sessões abertas para o papel novo valer já no próximo login.
await auth.revokeRefreshTokens(user.uid);
console.log(`${flag === '--remove' ? 'Acesso de administrador removido de' : 'Acesso de administrador concedido a'} ${email}.`);

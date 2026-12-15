/**
 * Testes das regras do Firestore (firestore.rules) no emulador local.
 * Rodar com: npm run test:rules
 */
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, getDoc, getDocs, collection, setDoc, updateDoc, increment } from 'firebase/firestore';

let env: RulesTestEnvironment;

const today = new Date().toISOString().slice(0, 10);
const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);

function baseProfile(uid: string, email: string) {
  return {
    uid,
    email,
    displayName: 'Teste',
    role: 'user',
    credits: 10,
    dailyCredits: 2,
    inviteCredits: 0,
    shareCredits: 0,
    isUnlimited: false,
    plan: 'free',
    streak: 1,
    lastLoginDate: yesterday,
    lastDailyUpdate: yesterday,
    lastInviteDate: '',
    lastShareDate: '',
  };
}

const alice = () => env.authenticatedContext('alice', { email: 'alice@example.com' }).firestore();
const bob = () => env.authenticatedContext('bob', { email: 'bob@example.com' }).firestore();
const admin = () =>
  env.authenticatedContext('chefe', { email: 'chefe@example.com', admin: true }).firestore();
// Conta com o antigo e-mail fixo de admin, mas sem a claim: não pode ser admin.
const oldAdminEmail = () =>
  env.authenticatedContext('impostor', { email: 'admin@style.com' }).firestore();

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'style-rules-test',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});

afterAll(async () => {
  await env.cleanup();
});

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'users/alice'), baseProfile('alice', 'alice@example.com'));
    await setDoc(doc(db, 'users/bob'), baseProfile('bob', 'bob@example.com'));
    await setDoc(doc(db, 'finance/f1'), { type: 'entry', amount: 10 });
    await setDoc(doc(db, 'posts/p1'), { userId: 'bob', imageUrl: 'https://x.test/a.png', type: 'haircut', likes: 0, votes: 0, createdAt: 'x' });
    await setDoc(doc(db, 'bookings/b1'), { userId: 'alice', service: 'corte', status: 'pending', bookingDate: today, timeSlot: '10:00' });
  });
});

describe('perfis de usuário', () => {
  it('cada usuário lê só o próprio perfil', async () => {
    await assertSucceeds(getDoc(doc(alice(), 'users/alice')));
    await assertFails(getDoc(doc(alice(), 'users/bob')));
    await assertFails(getDocs(collection(alice(), 'users')));
  });

  it('o antigo e-mail de admin sem a claim não lê nada de ninguém', async () => {
    await assertFails(getDocs(collection(oldAdminEmail(), 'users')));
    await assertFails(getDoc(doc(oldAdminEmail(), 'finance/f1')));
  });

  it('a claim admin dá acesso ao painel', async () => {
    await assertSucceeds(getDocs(collection(admin(), 'users')));
    await assertSucceeds(getDoc(doc(admin(), 'finance/f1')));
    await assertSucceeds(updateDoc(doc(admin(), 'users/alice'), { isUnlimited: true, plan: 'pro' }));
  });

  it('cadastro novo só como usuário comum', async () => {
    const db = env.authenticatedContext('carol', { email: 'carol@example.com' }).firestore();
    const ref = doc(db, 'users/carol');
    await assertFails(setDoc(ref, { ...baseProfile('carol', 'carol@example.com'), role: 'admin' }));
    await assertFails(setDoc(ref, { ...baseProfile('carol', 'carol@example.com'), isUnlimited: true }));
    await assertFails(setDoc(ref, { ...baseProfile('carol', 'carol@example.com'), credits: 999999 }));
    await assertFails(setDoc(ref, { ...baseProfile('carol', 'carol@example.com'), plan: 'pro' }));
    await assertFails(setDoc(ref, baseProfile('carol', 'outro@example.com')));
    await assertSucceeds(setDoc(ref, baseProfile('carol', 'carol@example.com')));
  });

  it('usuário não se dá plano, créditos, ilimitado nem papel de admin', async () => {
    const ref = doc(alice(), 'users/alice');
    await assertFails(updateDoc(ref, { isUnlimited: true }));
    await assertFails(updateDoc(ref, { plan: 'pro' }));
    await assertFails(updateDoc(ref, { role: 'admin' }));
    await assertFails(updateDoc(ref, { credits: 999999 }));
    await assertFails(updateDoc(ref, { credits: increment(1) }));
    await assertFails(updateDoc(ref, { status: 'active', expiryDate: '2099-01-01' }));
  });

  it('usuário gasta créditos e edita os próprios dados', async () => {
    const ref = doc(alice(), 'users/alice');
    await assertSucceeds(updateDoc(ref, { credits: increment(-1) }));
    await assertSucceeds(updateDoc(ref, { dailyCredits: increment(-1) }));
    await assertSucceeds(updateDoc(ref, { displayName: 'Alice', phone: '71999999999' }));
    await assertFails(updateDoc(ref, { credits: -5 }));
    await assertFails(updateDoc(doc(alice(), 'users/bob'), { displayName: 'hack' }));
  });

  it('reposição e bônus diários uma vez por dia', async () => {
    const ref = doc(alice(), 'users/alice');
    await assertSucceeds(updateDoc(ref, { dailyCredits: 0 }));
    // Primeiro acesso do dia: volta para 2.
    await assertSucceeds(updateDoc(ref, { lastLoginDate: today, dailyCredits: 2, inviteCredits: 0, shareCredits: 0, streak: 2 }));
    // Depois de gastar, não dá para repor de novo no mesmo dia.
    await assertSucceeds(updateDoc(ref, { dailyCredits: 0 }));
    await assertFails(updateDoc(ref, { lastLoginDate: today, dailyCredits: 2 }));
    // Bônus de sequência: até +5, uma vez por dia.
    await assertSucceeds(updateDoc(ref, { lastDailyUpdate: today, dailyCredits: increment(2) }));
    await assertFails(updateDoc(ref, { lastDailyUpdate: today, dailyCredits: increment(2) }));
    // Data no futuro distante não vale.
    await assertFails(updateDoc(ref, { lastDailyUpdate: '2099-01-01', dailyCredits: increment(5) }));
    // Convite (2) e compartilhamento (1).
    await assertFails(updateDoc(ref, { lastInviteDate: today, inviteCredits: 50 }));
    await assertSucceeds(updateDoc(ref, { lastInviteDate: today, inviteCredits: 2 }));
    await assertSucceeds(updateDoc(ref, { lastShareDate: today, shareCredits: 1 }));
    await assertFails(updateDoc(ref, { shareCredits: 5 }));
  });
});

describe('outras coleções', () => {
  it('finanças e assinaturas só para admin', async () => {
    await assertFails(getDoc(doc(alice(), 'finance/f1')));
    await assertFails(setDoc(doc(alice(), 'subscriptions/s1'), { userId: 'alice' }));
  });

  it('curtidas e votos sobem de 1 em 1', async () => {
    const ref = doc(alice(), 'posts/p1');
    await assertSucceeds(updateDoc(ref, { likes: increment(1) }));
    await assertSucceeds(updateDoc(ref, { votes: increment(1) }));
    await assertFails(updateDoc(ref, { likes: 1000 }));
    await assertFails(updateDoc(ref, { userId: 'alice' }));
  });

  it('cliente não confirma o próprio agendamento', async () => {
    const ref = doc(alice(), 'bookings/b1');
    await assertFails(updateDoc(ref, { status: 'confirmed' }));
    await assertSucceeds(updateDoc(ref, { status: 'cancelled' }));
    await assertFails(getDoc(doc(bob(), 'bookings/b1')));
  });
});

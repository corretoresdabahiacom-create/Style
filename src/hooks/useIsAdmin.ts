import { useEffect, useState } from 'react';
import { onIdTokenChanged } from 'firebase/auth';
import { auth } from '../firebase';

/**
 * Diz se o usuário logado é administrador.
 *
 * O papel de administrador vem da "custom claim" `admin: true` do Firebase Auth,
 * que só pode ser gravada no servidor (Admin SDK, ver scripts/set-admin-claim.mjs).
 * Este hook serve apenas para mostrar ou esconder telas: quem bloqueia de verdade
 * o acesso aos dados são as regras do Firestore (firestore.rules), que conferem
 * a mesma claim no servidor.
 */
export function useIsAdmin() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let refreshed = false;
    const unsubscribe = onIdTokenChanged(auth, async (user) => {
      if (!user) {
        setIsAdmin(false);
        setChecking(false);
        return;
      }
      try {
        // Na primeira leitura força a renovação do token, para pegar uma claim
        // recém-atribuída sem exigir novo login.
        const result = await user.getIdTokenResult(!refreshed);
        refreshed = true;
        setIsAdmin(result.claims.admin === true);
      } catch {
        setIsAdmin(false);
      } finally {
        setChecking(false);
      }
    });
    return unsubscribe;
  }, []);

  return { isAdmin, checking };
}

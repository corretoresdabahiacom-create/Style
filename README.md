# Style AI

Simulador de cortes, looks e cuidados com IA. React + Vite no navegador, Firebase (Auth e Firestore) como backend.

## Rodar localmente

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # gera dist/
npm test           # testa as regras do Firestore no emulador (precisa de Java)
```

As chaves de IA ficam em `.env.local` (veja `.env.example`) e nunca devem ser versionadas.

## Administrador

Não existe senha nem conta padrão de administrador no código. O papel de admin é a
custom claim `admin: true` do Firebase Auth, gravada só no servidor:

```bash
export GOOGLE_APPLICATION_CREDENTIALS=/caminho/fora/do/repo/chave-conta-servico.json
npm run set-admin -- email@dominio.com            # dar acesso
npm run set-admin -- email@dominio.com --remove   # tirar acesso
```

As regras do Firestore (`firestore.rules`) conferem essa claim. A conta precisa ter o
e-mail confirmado. Depois de rodar o script, a pessoa entra de novo em `/admin-login`.

## Publicar as regras do Firestore

O banco usado pelo app é o `firestoreDatabaseId` de `firebase-applet-config.json`.
Publique `firestore.rules` nesse banco (Console do Firebase > Firestore > Regras, ou
`firebase deploy --only firestore:rules` com o banco configurado em `firebase.json`).

## Textos legais

Termos de Uso, Política de Privacidade e Política de Cookies ficam em `src/legal/content.ts`
e são rascunhos para revisão de advogado. Preencha os dados da empresa (razão social,
CNPJ, endereço, e-mail, encarregado de dados) em `src/legal/company.ts`.

/**
 * Textos legais do Style AI (RASCUNHO para revisão de advogado).
 *
 * Escritos em português para o público do Brasil. Os campos entre colchetes vêm
 * de src/legal/company.ts e precisam ser preenchidos antes de publicar.
 */
import { COMPANY, LEGAL_VERSION_DATE, PRO_PRICE_BRL, REFUND_DAYS } from './company';

export type LegalSection = { title: string; paragraphs: string[] };
export type LegalDoc = { slug: string; title: string; intro: string; sections: LegalSection[] };

const company = `${COMPANY.legalName}, CNPJ ${COMPANY.cnpj}, com sede em ${COMPANY.address}`;

/** Empresas de IA que recebem a foto (e, na análise biométrica, o áudio) para gerar o resultado. */
export const AI_PROVIDERS = [
  'Google (Gemini), Estados Unidos',
  'OpenAI, Estados Unidos',
  'Anthropic, Estados Unidos',
  'DeepSeek, China',
];

export const TERMS: LegalDoc = {
  slug: 'termos',
  title: 'Termos de Uso',
  intro: `Versão de ${LEGAL_VERSION_DATE}. Estes termos regem o uso do ${COMPANY.appName}, oferecido por ${company}. Ao criar a conta e marcar a caixa de aceite, você concorda com eles e com a Política de Privacidade.`,
  sections: [
    {
      title: '1. O serviço',
      paragraphs: [
        `O ${COMPANY.appName} simula cortes de cabelo, looks e cuidados a partir de uma foto sua, usando inteligência artificial. As imagens geradas são ilustrativas: o resultado real de um corte ou de uma peça de roupa pode ser diferente.`,
        'O serviço depende de provedores de IA e de hospedagem. Podemos fazer manutenções e corrigir falhas; quando uma interrupção for planejada, avisaremos com antecedência sempre que possível.',
      ],
    },
    {
      title: '2. Conta e idade mínima',
      paragraphs: [
        'Para usar o app é preciso ter 18 anos ou mais e informar dados verdadeiros no cadastro. Você é responsável por manter sua senha em sigilo.',
        'Não envie fotos de outras pessoas sem a autorização delas, nem fotos de menores de idade.',
      ],
    },
    {
      title: '3. Créditos e planos',
      paragraphs: [
        'O plano gratuito dá créditos de boas-vindas e uma pequena reposição diária. Cada geração consome créditos, como mostrado na tela antes de gerar.',
        `O plano Pro custa ${PRO_PRICE_BRL.monthly} por mês, ou ${PRO_PRICE_BRL.annual} por ano pago à vista. A assinatura renova automaticamente pelo mesmo valor, no mesmo dia de cada mês (ou ano), até você cancelar. Se o preço mudar, avisaremos com pelo menos 30 dias de antecedência e você poderá cancelar antes de pagar o novo valor.`,
        'A cobrança do plano Pro ainda não está disponível no app. Quando estiver, o valor total, a forma de pagamento e a data da renovação serão mostrados antes da confirmação.',
      ],
    },
    {
      title: '4. Cancelamento e reembolso',
      paragraphs: [
        `Você pode cancelar a assinatura a qualquer momento na página Assinatura do app ou pelo e-mail ${COMPANY.contactEmail}. O cancelamento impede a próxima renovação, e o acesso Pro continua até o fim do período já pago.`,
        `Direito de arrependimento: em até ${REFUND_DAYS} dias da primeira contratação, você pode desistir e receber de volta o valor integral pago, pelo mesmo meio de pagamento (art. 49 do Código de Defesa do Consumidor).`,
        'Depois desse prazo não há devolução proporcional do período em curso, salvo cobrança indevida ou falha nossa que impeça o uso do serviço, casos em que devolvemos o valor correspondente.',
      ],
    },
    {
      title: '5. Uso aceitável',
      paragraphs: [
        'Não é permitido usar o app para criar conteúdo ilegal, ofensivo, sexual, que imite outra pessoa sem autorização ou que viole direitos de terceiros, nem tentar burlar limites de créditos ou a segurança do sistema.',
        'Podemos suspender contas que descumpram estes termos, informando o motivo e permitindo que você se manifeste, exceto quando a lei exigir ação imediata.',
      ],
    },
    {
      title: '6. Seu conteúdo e o feed',
      paragraphs: [
        'As fotos e imagens continuam sendo suas. Você nos autoriza a processá-las apenas para gerar os resultados que pediu.',
        'Ao publicar uma imagem no feed da comunidade, ela fica visível para qualquer visitante, com seu nome e foto de perfil. Você pode pedir a exclusão de uma publicação a qualquer momento pelo e-mail de contato.',
      ],
    },
    {
      title: '7. Responsabilidade',
      paragraphs: [
        'Respondemos pelos danos causados por falhas do serviço nos termos do Código de Defesa do Consumidor. Não respondemos por decisões estéticas tomadas a partir de simulações ilustrativas nem por uso do app em desacordo com estes termos.',
      ],
    },
    {
      title: '8. Alterações e contato',
      paragraphs: [
        'Se estes termos mudarem, avisaremos no app antes de a nova versão valer. Dúvidas, pedidos e reclamações: ' + COMPANY.contactEmail + '.',
        `Fica eleito o foro do domicílio do consumidor. Para clientes que não sejam consumidores, o foro da comarca de ${COMPANY.forumCity}.`,
      ],
    },
  ],
};

export const PRIVACY: LegalDoc = {
  slug: 'privacidade',
  title: 'Política de Privacidade',
  intro: `Versão de ${LEGAL_VERSION_DATE}. Esta política explica quais dados pessoais o ${COMPANY.appName} trata, por quê e quais são seus direitos pela Lei Geral de Proteção de Dados (LGPD, Lei 13.709/2018). O controlador dos dados é ${company}.`,
  sections: [
    {
      title: '1. Dados que coletamos',
      paragraphs: [
        'Cadastro: nome, e-mail, telefone (opcional) e, se você entrar com o Google, a foto de perfil da conta Google.',
        'Uso do app: créditos, plano, sequência de dias de uso, opções escolhidas em cada geração (estilo, tipo de rosto, texto do pedido), agendamentos e publicações que você fizer no feed.',
        'Foto do rosto e, na análise biométrica, gravação curta de voz: usadas apenas no momento da geração ou da análise. Não guardamos a foto original nem o áudio no nosso banco de dados.',
        'Dados técnicos: endereço IP e informações do navegador registrados pelos serviços de hospedagem e login, por segurança.',
      ],
    },
    {
      title: '2. Para que usamos e com qual base legal',
      paragraphs: [
        'Criar e manter sua conta e controlar créditos: execução do contrato (art. 7º, V).',
        'Analisar sua foto e sua voz para simular estilos: consentimento específico e destacado, pedido antes do primeiro envio de foto (art. 11, I), porque imagens do rosto e voz podem ser dados biométricos. Você pode retirar esse consentimento a qualquer momento.',
        'Segurança, prevenção de fraude e cumprimento de obrigações legais: legítimo interesse e obrigação legal (art. 7º, II e IX).',
      ],
    },
    {
      title: '3. Com quem compartilhamos',
      paragraphs: [
        'Google Firebase (Google Cloud), para login, banco de dados e hospedagem.',
        'Provedores de inteligência artificial que recebem a foto (e o áudio, quando houver) para gerar o resultado: ' + AI_PROVIDERS.join('; ') + '. Cada provedor trata os dados conforme seus próprios termos para clientes de API.',
        'Não vendemos dados pessoais e não usamos seus dados para publicidade direcionada.',
      ],
    },
    {
      title: '4. Transferência internacional',
      paragraphs: [
        'Os provedores acima ficam fora do Brasil (Estados Unidos e China). A transferência é feita para executar o serviço que você pediu e com seu consentimento específico (art. 33, VIII e IX).',
      ],
    },
    {
      title: '5. Por quanto tempo guardamos',
      paragraphs: [
        'Dados da conta: enquanto a conta existir. Após a exclusão, apagamos em até 30 dias, exceto o que a lei mandar guardar (por exemplo, registros de acesso por 6 meses, Marco Civil da Internet, art. 15, e dados fiscais pelo prazo legal).',
        'Fotos e áudios enviados para análise: não ficam no nosso banco. Publicações no feed ficam até você pedir a exclusão.',
      ],
    },
    {
      title: '6. Seus direitos',
      paragraphs: [
        'Você pode pedir confirmação e acesso aos seus dados, correção, anonimização, portabilidade, exclusão, informação sobre compartilhamentos e revogação do consentimento (art. 18 da LGPD).',
        `Para exercer seus direitos, escreva para o encarregado de dados, ${COMPANY.dpoName}, em ${COMPANY.dpoEmail}. Respondemos em até 15 dias. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).`,
      ],
    },
    {
      title: '7. Segurança e menores',
      paragraphs: [
        'Usamos conexão criptografada, regras de acesso que permitem a cada usuário ver só os próprios dados e acesso administrativo restrito.',
        'O app não é destinado a menores de 18 anos. Se soubermos que coletamos dados de um menor, apagaremos.',
      ],
    },
    {
      title: '8. Cookies',
      paragraphs: ['Veja a Política de Cookies para saber o que fica guardado no seu navegador.'],
    },
  ],
};

export const COOKIES: LegalDoc = {
  slug: 'cookies',
  title: 'Política de Cookies',
  intro: `Versão de ${LEGAL_VERSION_DATE}. Cookies e armazenamento local são pequenos arquivos que o site guarda no seu navegador.`,
  sections: [
    {
      title: '1. O que usamos',
      paragraphs: [
        'Somente armazenamento essencial: a sessão de login do Firebase, sua escolha de tema (claro ou escuro), um controle técnico de recarga de páginas e o registro de que você viu este aviso e deu consentimento para o envio de fotos.',
        'Esses itens são necessários para o app funcionar e não dependem de consentimento (LGPD, art. 7º, V).',
      ],
    },
    {
      title: '2. O que não usamos',
      paragraphs: [
        'Não usamos Google Analytics, Meta Pixel nem outros cookies de análise ou publicidade. Se um dia passarmos a usar, eles só serão ativados depois que você aceitar no aviso de cookies, e você poderá recusar.',
        'Banners de parceiros exibidos no app podem carregar imagens ou vídeos de sites de terceiros, que seguem as próprias políticas.',
      ],
    },
    {
      title: '3. Como apagar',
      paragraphs: [
        'Você pode apagar os dados do site nas configurações do navegador. Ao fazer isso, sua sessão é encerrada e as preferências voltam ao padrão.',
      ],
    },
  ],
};

export const LEGAL_DOCS: Record<string, LegalDoc> = {
  termos: TERMS,
  privacidade: PRIVACY,
  cookies: COOKIES,
};

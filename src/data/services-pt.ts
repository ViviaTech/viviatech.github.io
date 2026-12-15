/** European Portuguese overrides for Services; merged onto services.ts by getServices(). */
import type { DeepPartial } from '../i18n/index';
import type { PRESENCE, TECH } from './services';

export const TECH_PT: DeepPartial<typeof TECH> = {
  title: 'Tecnologia',
  status: 'Disponível',
  line: 'Para fundadores, equipas e empresas a desenvolver software ou hardware.',
  services: [
    {
      name: 'Desenvolvimento de software',
      problem: 'Aplicações de ambiente de trabalho, ferramentas de desenvolvimento, aplicações web e extensões criadas de raiz ou expandidas.',
    },
    {
      name: 'Desenvolvimento de hardware e prototipagem',
      problem: 'Protótipos iniciais e testes de viabilidade para validar uma ideia de hardware e perceber o que implica produzi-la de forma acessível.',
    },
    {
      name: 'Consultoria tecnológica',
      problem: 'Segunda opinião sobre arquitetura, ferramentas e custos de manutenção antes de avançar para uma solução.',
    },
    {
      name: 'Ferramentas e sistemas à medida',
      problem: 'Software interno e ferramentas de fluxo de trabalho moldadas à sua equipa quando os produtos prontos não chegam.',
    },
    {
      name: 'Investigação técnica e prova de conceito',
      problem: 'Protótipos focados para validar uma abordagem cedo e identificar limites antes de investir no desenvolvimento completo.',
    },
  ],
};

export const PRESENCE_PT: DeepPartial<typeof PRESENCE> = {
  title: 'Presença online',
  status: 'A aceitar projetos',
  line: 'Sites, vídeo curto e configuração de Google Business Profile para negócios locais.',
  together: 'Disponíveis em separado ou combinados numa única solução para o seu negócio.',
  principles: [
    'Cada projeto começa com uma chamada curta e âmbito escrito com entregáveis, prazos e limites claros.',
    'Mantém sempre a propriedade do domínio, perfil Google, contas e ficheiros finais. Trabalhamos com acesso de gestor, nunca com as suas palavras-passe.',
    'Todos os links telefónicos, botões de WhatsApp, formulários e mapas são testados em telemóvel e computador antes do lançamento.',
    'Focamo-nos em clareza, rapidez e informação rigorosa, sem prometer posições no Google, visualizações ou seguidores.',
  ],
  services: [
    {
      name: 'Sites',
      short: 'Sites',
      promise: 'Sites rápidos, pensados primeiro para telemóvel, focados em chamadas, WhatsApp e pedidos de orçamento.',
      includes: [
        'Serviços explicados de forma clara',
        'Botões de clique para ligar e WhatsApp',
        'Formulário de contacto ou orçamento à medida',
        'Mapa, direções e horário de funcionamento',
        'Pensado primeiro para telemóvel, com metadados SEO cuidados',
        'Atualizações e manutenção contínua opcionais',
      ],
      what: [
        'Um site focado, desenhado de raiz para o seu negócio local: o que faz, exemplos do seu trabalho e formas diretas de contacto.',
        'Otimizado para telemóvel e carregamento rápido, com títulos, descrições e imagens bem dimensionadas para os motores de busca.',
      ],
      steps: [
        'Chamada curta e âmbito escrito com páginas, formulários e entregáveis.',
        'Envio do logótipo, serviços, fotografias, horários e zona de atuação.',
        'Construção de uma pré-visualização e uma ronda consolidada de revisões.',
        'Testes completos em telemóvel e computador, lançamento e entrega total das contas.',
      ],
      note: 'Os formulários recolhem apenas os dados necessários com avisos de privacidade adequados. O domínio e as contas ficam sempre em seu nome, com acompanhamento contínuo opcional.',
    },
    {
      name: 'Vídeo de formato curto',
      short: 'Vídeo',
      promise: 'Vídeos verticais para Instagram Reels, TikTok e YouTube Shorts, entregues legendados e prontos a publicar.',
      includes: [
        'Ideias e guião de planos',
        'Filmagem no local ou edição do seu material',
        'Edição, som e correção de cor',
        'Legendas e ecrãs finais limpos',
        'Ficheiros 9:16 prontos para cada plataforma',
      ],
      what: [
        'Vídeos verticais curtos focados no espaço, produtos, equipa, bastidores ou dicas práticas.',
        'Planeamos os planos, filmamos no seu espaço ou editamos gravações que já tenha, entregando tudo pronto a publicar.',
      ],
      steps: [
        'Briefing de objetivos, público e tom, seguido de lista de planos.',
        'Filmagem no local (com consentimento claro de quem aparece) ou revisão do seu material.',
        'Edição, legendas, áudio licenciado e correção de cor.',
        'Uma ronda consolidada de feedback e entrega final.',
      ],
      note: 'Inclui apenas produção de vídeo (não gestão de contas, resposta a comentários nem anúncios pagos). Toda a música e recursos têm licença comercial, e a propriedade dos ficheiros finais e brutos é definida por escrito.',
    },
    {
      name: 'Google Business Profile',
      short: 'Perfil Google',
      promise: 'Ficha Google completa e atualizada para quem procura por perto ver horários, serviços e direções num toque.',
      includes: [
        'Reivindicação ou recuperação da ficha',
        'Categorias, serviços e descrição do negócio',
        'Horários normais, feriados e links diretos',
        'Fotografias aprovadas e logótipo',
        'Guia prático para pedir e responder a avaliações',
        'Atualizações contínuas opcionais',
      ],
      what: [
        'Analisamos a ficha pública atual, corrigimos dados em falta ou desatualizados e configuramos categorias, serviços, fotos e links.',
        'Todas as alterações são validadas consigo antes de ficarem públicas.',
      ],
      steps: [
        'Revisão da ficha pública atual e confirmação de elegibilidade.',
        'Acesso de gestor mantendo-se sempre como único proprietário.',
        'Atualização de categorias, serviços, horários, fotos e apoio na verificação Google se necessário.',
        'Entrega com resumo das alterações e guia curto para atualizações futuras.',
      ],
      note: 'O Google Business Profile destina-se a negócios com atendimento presencial (nas suas instalações ou no local do cliente). Não usamos moradas falsas, nomes cheios de palavras-chave nem avaliações pagas.',
    },
  ],
};

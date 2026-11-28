/** European Portuguese overrides for Services; merged onto services.ts by getServices(). */
import type { DeepPartial } from '../i18n/index';
import type { PRESENCE, TECH } from './services';

export const TECH_PT: DeepPartial<typeof TECH> = {
  title: 'Tecnologia',
  status: 'Disponível',
  line: 'Para fundadores, equipas e empresas a construir algo técnico.',
  services: [
    {
      name: 'Desenvolvimento de software',
      problem: 'Precisa de uma aplicação, ferramenta ou extensão de raiz, ou de levar mais longe uma que já existe.',
    },
    {
      name: 'Desenvolvimento de hardware e prototipagem',
      problem: 'Tem uma ideia para um dispositivo e precisa de saber se pode funcionar e o que implica construí-lo de forma acessível.',
    },
    {
      name: 'Consultoria tecnológica',
      problem: 'Enfrenta uma decisão técnica e quer uma segunda opinião clara: que abordagem seguir, que ferramentas escolher e quanto custará manter.',
    },
    {
      name: 'Soluções tecnológicas à medida',
      problem: 'Os produtos prontos não se ajustam à forma como trabalha e precisa de algo moldado aos seus requisitos.',
    },
    {
      name: 'Investigação técnica e prova de conceito',
      problem: 'Antes de avançar para o desenvolvimento completo, quer provas de que a ideia funciona e uma avaliação honesta dos seus limites.',
    },
  ],
};

export const PRESENCE_PT: DeepPartial<typeof PRESENCE> = {
  title: 'Presença online',
  status: 'A aceitar projetos',
  line: 'Para negócios locais que querem ser encontrados, inspirar confiança e facilitar o contacto sem obrigar ninguém a procurar um número de telefone.',
  together:
    'Um negócio, uma presença: um site, um perfil Google que aponta para ele e vídeos que dão motivos para visitar. Escolha um, ou os três.',
  promises: [
    { text: 'Não prometemos posições no Google, visualizações, seguidores nem um número garantido de novos clientes. Ninguém honesto o pode fazer.' },
    { text: 'Acordamos o âmbito por escrito antes de começar e testamos cada link telefónico, formulário e mapa antes de ir para o ar.' },
    { text: 'Mantém sempre a propriedade: o seu domínio, o seu perfil Google, as suas contas e os seus ficheiros. Trabalhamos com acesso de gestor, nunca com a sua palavra-passe.' },
    { text: 'Sem avaliações falsas, sem avaliações pagas e sem detalhes inventados. Tudo é validado consigo primeiro.' },
  ],
  services: [
    {
      name: 'Sites que geram contacto',
      short: 'Sites',
      promise: 'Um site claro e rápido que transforma uma visita numa chamada, numa mensagem de WhatsApp ou num pedido de orçamento.',
      includes: [
        'Os seus serviços explicados de forma clara',
        'Clique para ligar e WhatsApp',
        'Formulário de pedido ou orçamento',
        'Mapa, direções e horário',
        'Pensado primeiro para telemóvel',
        'Acompanhamento contínuo opcional',
      ],
      forWho:
        'Ofícios e serviços ao domicílio, cabeleireiros e barbearias, restaurantes e cafés, ginásios e treinadores, explicadores e profissionais independentes, turismo local: qualquer negócio cujos clientes querem sobretudo saber o que faz, onde está e como entrar em contacto.',
      what: [
        'Um site com poucas páginas bem focadas: o que oferece, razões para confiar no seu trabalho e todas as formas de contactar, com um formulário que faz as perguntas certas para a sua área.',
        'É pensado primeiro para telemóvel e carrega depressa, com títulos de página, descrições e dimensões de imagem cuidados para que os motores de busca o compreendam bem.',
        'Se quiser, mantemo-lo atualizado depois: pequenas alterações de texto e fotografias, atualizações técnicas, cópias de segurança e verificação de disponibilidade.',
      ],
      isnt: 'Um desenvolvimento à medida sem âmbito definido, nem uma promessa de primeira página no Google.',
      steps: [
        'Uma chamada curta e, depois, o âmbito por escrito: as páginas, o formulário, o que está incluído e o que não está.',
        'Envia o seu material: logótipo, serviços, fotografias, horários e zona de atuação.',
        'Construímos uma primeira versão e enviamos uma pré-visualização.',
        'Uma ronda de feedback consolidado.',
        'Testamos cada link, formulário, mapa e número de telefone em telemóveis e computadores.',
        'Lançamento e entrega. O domínio e as contas são seus.',
        'Acompanhamento contínuo opcional.',
      ],
      needs: 'O nome e logótipo do negócio, os serviços que presta, algumas boas fotografias, horários e zona de atuação, e o domínio que pretende (ou ajuda a escolher um).',
      rules: [
        { title: 'Privacidade de raiz', text: 'Os formulários recolhem apenas o necessário, com os avisos e o consentimento devidos aos visitantes.' },
        { title: 'Sem dependência', text: 'O domínio e as contas são seus; nada depende de nós para continuar a funcionar.' },
      ],
      visual: 'Demonstração, não é um cliente.',
    },
    {
      name: 'Vídeo de formato curto',
      short: 'Vídeo',
      promise: 'Vídeos verticais para Instagram, TikTok e YouTube Shorts: planeados, filmados ou editados, legendados e prontos a publicar.',
      includes: [
        'Ideias e guião de planos',
        'Sessão de filmagem ou edição do seu material',
        'Edição, som e cor',
        'Legendas e ecrãs finais com a sua marca',
        'Ficheiros prontos para cada plataforma',
      ],
      forWho: 'Restaurantes e cafés, salões e estúdios, ginásios e treinadores, lojas e criadores, turismo e atividades, e ofícios que podem mostrar o trabalho feito.',
      what: [
        'Vídeos verticais curtos com uma ideia clara por trás de cada um: os seus produtos, o espaço, a equipa, bastidores ou uma dica rápida.',
        'Planeamos os planos, filmamos no seu espaço ou editamos o que já tem e entregamos ficheiros legendados prontos a publicar.',
      ],
      isnt: 'Gestão de redes sociais, resposta a comentários, anúncios pagos, contratação de influenciadores ou promessas de visualizações e seguidores. São outros trabalhos.',
      steps: [
        'Briefing: o que quer mostrar, para quem e em que tom.',
        'Plano de conteúdos: ganchos, lista de planos e apelo à ação.',
        'Autorizações tratadas primeiro: pessoas em câmara, espaço, música e elementos da marca.',
        'Filmagem, ou o seu próprio material.',
        'Edição: cortes, legendas, som, cor e identidade visual.',
        'Uma ronda consolidada de feedback.',
        'Entrega, pronto a publicar.',
      ],
      rules: [
        { title: 'Sempre licenciado', text: 'Apenas música, tipos de letra e imagens licenciados para uso comercial nas plataformas onde publica.' },
        { title: 'Consentimento em câmara', text: 'Todas as pessoas identificáveis autorizam antes de filmarmos, e mantemos clientes fora de plano salvo autorização expressa.' },
        { title: 'Propriedade clara', text: 'Quem detém os ficheiros finais e o material bruto fica definido por escrito.' },
      ],
      visual: 'Ilustração.',
    },
    {
      name: 'Google Business Profile',
      short: 'Perfil Google',
      promise: 'Uma ficha Google completa e rigorosa, para que quem está por perto veja horários, serviços e fotos corretos e possa ligar, obter direções ou visitar o site num toque.',
      includes: [
        'Reivindicação ou recuperação do perfil',
        'Categorias, serviços e descrição',
        'Horários, horários especiais e links',
        'Fotografias aprovadas e logótipo',
        'Como pedir e responder a avaliações',
        'Acompanhamento contínuo opcional',
      ],
      forWho: 'Negócios que atendem clientes presencialmente, nas suas instalações ou no local do cliente: restaurantes, salões, ginásios, ofícios e oficinas, comércio local, clínicas e consultórios, turismo.',
      what: [
        'Um perfil completo e correto: categorias certas, serviços, descrição, horários (incluindo feriados), fotografias, logótipo, links do site e de marcações, e uma forma clara de gerir avaliações.',
        'Começamos por analisar o que existe hoje e por uma lista curta do que corrigir primeiro.',
      ],
      isnt: 'Um atalho para o topo do mapa. O valor está no rigor, na informação completa e em mantê-lo atualizado.',
      steps: [
        'Analisamos o perfil existente usando apenas informação pública.',
        'Confirma a elegibilidade e dá-nos acesso de gestor. Mantém-se como proprietário.',
        'Revemos cada detalhe consigo e não alteramos nada sem a sua aprovação.',
        'Se a Google pedir verificação, acompanhamos o processo. A Google decide como e quando.',
        'Entrega: registo do que foi alterado e guia para atualizar horários e responder a avaliações por conta própria.',
        'Acompanhamento contínuo opcional: atualizações, publicações, renovação de fotografias e sugestões de resposta a avaliações para a sua aprovação.',
      ],
      rules: [
        { title: 'Elegibilidade primeiro', text: 'Os perfis destinam-se a negócios com atendimento presencial. Negócios apenas online e escritórios virtuais não são elegíveis, e dizemo-lo logo de início.' },
        { title: 'Nunca', text: 'Moradas falsas, fichas duplicadas, nomes cheios de palavras-chave, avaliações compradas ou incentivadas, nem promessas sobre posições ou chamadas.' },
      ],
      visual: 'Ilustração.',
    },
  ],
};

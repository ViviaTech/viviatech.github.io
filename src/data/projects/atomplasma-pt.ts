/** European Portuguese overrides for Atom Plasma; merged onto atomplasma.ts by lib/projects.ts. */
import type { DeepPartial } from '../../i18n/index';
import type { Project } from '../../lib/projects';

const projectPt: DeepPartial<Project> = {
  kind: 'Personalização do ambiente KDE Plasma',
  shortKind: 'Personalização do KDE Plasma',
  tagline: 'O seu computador. O seu estilo. As suas regras.',
  question: 'Porquê contentar-se com um ambiente de trabalho igual ao de toda a gente?',
  highlight: 'toda a gente?',
  summary:
    'O Atom adapta todo o ambiente de trabalho ao papel de parede: ilhas de vidro, lançador, aplicações e até a iluminação do teclado, em cada ecrã ligado.',
  description:
    'O Atom Plasma adapta o KDE Plasma 6 ao seu papel de parede, em todos os ecrãs: ilhas de vidro, lançador orbital, aplicações, terminais e iluminação. Gratuito e de código aberto.',
  card: 'Um projeto de personalização do ambiente de trabalho Linux, criado para dar aos utilizadores mais controlo sobre o aspeto e comportamento do seu sistema.',
  statement: [
    'Cada ecrã tem o seu próprio papel de parede.',
    'O Atom cria uma paleta a partir de cada imagem com a mesma análise percetual de cor, e todo o ambiente de trabalho acompanha: as cores e o vidro do Plasma, as molduras das janelas, terminais, VS Code, o navegador Zen, o ecrã de início de sessão e as luzes do teclado.',
  ],
  statusLabel: 'Estável',
  channel: 'Estável (canais beta e alpha disponíveis)',
  compatibility: 'KDE Plasma 6.8 em Wayland',
  cover: {
    alt: 'Um ambiente de trabalho Atom Plasma com aurora boreal sobre uma cordilheira, com ilhas de vidro na margem inferior',
  },
  spotlights: [
    {
      title: 'O lançador do Atom',
      text: 'Aplicações em anéis orbitais à volta de um núcleo de vidro, nas cores do papel de parede.',
      images: [
        { alt: 'Lançador do Atom sobre o papel de parede de aurora boreal: ícones de aplicações num anel à volta de um núcleo de vidro, com tons verdes' },
      ],
    },
    {
      title: 'Papel de parede claro, interface clara',
      text: 'Num papel de parede luminoso, todo o lançador fica claro, incluindo o vidro.',
      images: [
        { alt: 'Lançador do Atom em modo claro sobre uma floresta com nevoeiro: anel e núcleo de vidro claro' },
      ],
    },
    {
      title: 'Ilhas de vidro',
      text: 'Segmentos na margem do ecrã que acompanham o papel de parede, escuro ou claro, e se fundem sob uma janela maximizada.',
      images: [
        { alt: 'As ilhas de indicadores, estado e relógio em vidro escuro sobre o papel de parede de aurora boreal', label: 'Aurora · vidro escuro' },
        { alt: 'As mesmas ilhas em vidro claro sobre a floresta com nevoeiro', label: 'Floresta · vidro claro' },
      ],
    },
    {
      title: 'Um ambiente a combinar',
      text: 'O relógio de ecrã, a data e a meteorologia na paleta do papel de parede, com o Clawd a fazer companhia ao Claude Code.',
      images: [
        { alt: 'O relógio de ecrã, data e meteorologia sobre um cume nevado, com uma pequena criatura em pixel art no topo' },
      ],
    },
    {
      title: 'Void, para céus noturnos',
      text: 'Num papel de parede quase negro, o Atom escolhe Void: detalhes prateados e vidro discreto.',
      images: [
        { alt: 'Atom Plasma sobre a Via Láctea acima de arcos rochosos, com ilhas cinzento-prateadas' },
      ],
    },
    {
      title: 'Soft, para céus claros',
      text: 'Uma paleta azul-lavanda retirada de um cume nevado, aplicada a cada ilha e ao ambiente de trabalho.',
      images: [
        { alt: 'Atom Plasma sobre um cume nevado acima das nuvens, com detalhes azul-lavanda' },
      ],
    },
  ],
  features: [
    {
      title: 'Tema a partir do papel de parede',
      text: 'Uma paleta por papel de parede gerada por análise OKLab com cinco estilos, aplicada ao KDE, ao Plasma Style, molduras de janelas, terminais, VS Code, Zen, ecrã de início de sessão e iluminação do teclado.',
    },
    {
      title: 'Ilhas de vidro e painel adaptativo',
      text: 'Ilhas no ecrã que está a usar, acoplando sob uma janela maximizada; todos os pop-ups num único painel.',
    },
    {
      title: 'Sete materiais de superfície',
      text: 'Solid, Satin, Aurora, Sanded glass, Blur, Clear e Liquid glass — um shader de GPU sem consumo em repouso.',
    },
    {
      title: 'Dois lançadores',
      text: 'Os anéis orbitais Atom’s ou as linhas Simplified, com uma página Tema partilhada.',
    },
    {
      title: 'Módulos opcionais',
      text: 'Indicadores de utilização do Claude e do Gemini, ou os seus próprios módulos.',
    },
    {
      title: 'Todos os ecrãs, qualquer disposição',
      text: 'Os monitores são reconhecidos pelo EDID e configurados assim que são ligados; o tamanho da interface adapta-se à densidade de píxeis e à distância de visualização de cada ecrã.',
    },
    {
      title: 'Finder',
      text: 'Uma pesquisa que substitui o KRunner, sobre uma placa fosca por cima das janelas.',
    },
    {
      title: 'Atualizações seguras',
      text: 'Canais stable, beta ou alpha. A versão atual fica guardada como cópia de segurança e a atualização reverte automaticamente se o ambiente de trabalho não regressar.',
    },
    {
      title: 'Comando e teclado no ecrã',
      text: 'Controle todo o ambiente de trabalho com um comando de jogos, com um teclado no ecrã adaptado ao tema e ao seu esquema.',
    },
  ],
  releases: [
    {
      highlights: [
        'Uma biblioteca única de sete materiais partilhada pelo fundo do lançador, pelas ilhas e pelos pop-ups.',
        'Módulos opcionais: indicadores de utilização do Claude e do Gemini, ativáveis em separado, além dos seus próprios módulos.',
        'Lançador e início de sessão mais rápidos; correções na página Tema e no acoplamento sob janelas maximizadas.',
      ],
    },
    {
      highlights: [
        'Os anéis do lançador do Atom correm continuamente em todas as páginas.',
        'As indicações de controlo adaptam-se ao dispositivo em uso; corrigida uma condição de corrida intermitente no foco ao abrir o lançador.',
        'Atualizador: cópias de segurança e reversão mais seguras, mantendo o canal de versões escolhido.',
      ],
    },
    {
      highlights: [
        'Atom Manager: versão, atualizações, diagnósticos e detalhes da máquina num só sítio.',
        'Canais de versões com cópia de segurança e reversão automáticas, e um instalador numa só linha.',
        'Uma página Tema redesenhada e dois estilos de lançador.',
      ],
    },
    {
      highlights: ['Primeira versão: tema guiado pelo papel de parede em todos os ecrãs, com a sua própria shell.'],
    },
  ],
  install: [
    {
      label: 'Instalação numa linha',
      intro:
        'O instalador verifica primeiro o sistema (Plasma em Wayland e versão suportada), instala o que falta com um único pedido de palavra-passe e obtém a versão mais recente do canal escolhido.',
      steps: [
        { title: 'Executar o instalador' },
        { title: 'Terminar e voltar a iniciar sessão', text: 'O Plasma carrega a nova shell no início de sessão seguinte.' },
        { title: 'Concluir a configuração e escolher o primeiro papel de parede' },
        {
          title: 'Opcional: um canal mais recente',
          text: 'Para começar nas compilações beta (ou alpha) em vez de estável, defina o canal antes de executar o instalador.',
        },
      ],
    },
    {
      label: 'Inspecionar primeiro',
      intro:
        'Prefere ler antes de executar? Clone o repositório, pré-visualize cada alteração com um dry run e só depois instale. O comando `install` pode ser repetido em segurança e nunca substitui ficheiros que não criou; tudo o que precise de permissões de root é impresso para executar manualmente.',
      steps: [
        { title: 'Clonar o repositório' },
        { title: 'Pré-visualizar e instalar' },
        { title: 'Terminar e voltar a iniciar sessão, depois concluir' },
        {
          title: 'Atualizações num clone',
          text: 'Um clone em qualquer branch que não seja atom-release conta como cópia de programador: o Atom Manager avisa sobre novas versões, mas nunca o altera. `rice.py update` mostra os comandos.',
        },
      ],
    },
  ],
  requirements: [
    { label: 'Ambiente de trabalho', items: ['KDE Plasma 6.8', 'Uma sessão Wayland'] },
    {
      label: 'Pacotes necessários',
      items: ['Python 3 com Pillow, numpy, dbus-python e PyGObject', 'ImageMagick', 'Panel Colorizer'],
    },
    {
      label: 'Para compilar o módulo nativo',
      items: ['CMake e Ninja', 'Um compilador C++20', 'qt6-declarative', 'libdbusmenu-lxqt'],
    },
    {
      label: 'Opcional',
      items: [
        'Krohnkite para organização automática de janelas',
        'Darkly, Klassy e KWin better-blur-dx',
        'Limine e Plymouth para tema de arranque; Plasma Login Manager para o ecrã de início de sessão',
        'python-icalendar para Google Calendar no pop-up de calendário',
        'Claude Code ou Gemini CLI para os respetivos módulos de utilização',
      ],
    },
  ],
  tested: [
    'Desenvolvido e usado diariamente em CachyOS (baseado em Arch) com KDE Plasma 6.8 em Wayland, num portátil com dois monitores externos.',
    'A gestão de ecrãs está coberta por testes automatizados em mais de vinte disposições simuladas de monitores.',
  ],
  limitations: [
    'Cada versão suporta um intervalo específico do Plasma: a 1.1.2 destina-se ao Plasma 6.8, e o instalador verifica a versão antes de alterar qualquer ficheiro.',
    'Sessões X11 não são suportadas.',
    'A iluminação do teclado requer um portátil ASUS (asusd) ou um teclado Razer.',
    'Outras distribuições não estão testadas: o instalador apresenta a lista de pacotes para instalar manualmente.',
  ],
  troubleshooting: [
    {
      q: 'Algo não parece certo após instalar ou atualizar',
      a: 'Execute o diagnóstico. Testa cada parte da configuração e indica o que corrigir primeiro. O Atom Manager mostra as mesmas verificações em Health.',
    },
    {
      q: 'O ambiente de trabalho não regressou após uma atualização',
      a: 'O atualizador deteta o problema e reverte automaticamente para a compilação anterior. A compilação atual é também guardada num branch de cópia de segurança antes de cada atualização.',
    },
    {
      q: 'Os ecrãs estão com tamanho errado ou sobrepostos',
      a: 'Liste os monitores conhecidos pelo Atom e deixe-o corrigir a disposição.',
    },
    {
      q: 'Falta uma funcionalidade',
      a: 'As funcionalidades ativam-se quando a máquina tem o que precisam. O diagnóstico lista cada funcionalidade e o que falta para a ativar.',
    },
    {
      q: 'Reportar um erro',
      a: 'No Atom Manager, abra This machine e escolha Copy for a bug report, depois cole o resultado num novo issue no GitHub.',
    },
  ],
  links: [
    { label: 'Código-fonte no GitHub' },
    { label: 'Registo de alterações completo' },
    { label: 'Tags de versão' },
    { label: 'Notas de arquitetura' },
    { label: 'Licença (GPL-3.0)' },
  ],
  feedback: [
    { label: 'Reportar um erro', text: 'Algo avariado ou com comportamento estranho.' },
    { label: 'Sugerir uma funcionalidade', text: 'Uma ideia para tornar o Atom melhor.' },
    { label: 'Colocar uma questão', text: 'Instalação, compatibilidade ou outro tema.' },
    { label: 'Ver issues abertos', text: 'Veja o que já é conhecido e o que está a ser trabalhado.' },
  ],
  cta: {
    title: 'Pronto para personalizar o seu ambiente de trabalho?',
    text: 'Explore o Atom Plasma, veja a versão mais recente ou fale com a ViVia.',
  },
};

export default projectPt;

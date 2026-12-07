/** European Portuguese overrides for Atom; merged onto atom.ts by lib/projects.ts. */
import type { DeepPartial } from '../../i18n/index';
import type { Project } from '../../lib/projects';

const projectPt: DeepPartial<Project> = {
  kind: 'Shell de ambiente de trabalho sobre o KDE Plasma',
  shortKind: 'Shell para o KDE Plasma',
  tagline: 'Cada superfície redesenhada. O KDE por baixo.',
  question: 'Um ambiente moldado pelo seu papel de parede.',
  highlight: 'papel de parede.',
  summary: 'Uma nova barra, lançador, notificações e definições no KDE Plasma, com o tema do papel de parede de cada ecrã.',
  description:
    'O Atom Desktop é uma shell de ambiente de trabalho construída sobre o KDE Plasma: uma nova barra, lançador, notificações e definições, com aplicações, terminais e luzes a seguir o papel de parede de cada ecrã. Gratuito e de código aberto.',
  card: 'Uma shell de ambiente de trabalho construída sobre o KDE Plasma: tudo o que toca, redesenhado e com o tema do seu papel de parede, com o KWin e o KDE Frameworks por baixo.',
  statement: [
    'Cada ecrã tem o seu próprio papel de parede.',
    'O Atom extrai uma paleta percetual de cada imagem, e a shell, as aplicações, os terminais, o login e as luzes acompanham.',
  ],
  statusLabel: 'Estável',
  channel: 'Estável, beta, alpha',
  compatibility: 'KDE Plasma 6.8 em Wayland',
  cover: {
    alt: 'Um ambiente de trabalho Atom Desktop com aurora boreal sobre uma cordilheira, com ilhas de vidro na margem inferior',
  },
  spotlights: [
    {
      title: 'Lançador orbital',
      text: 'Aplicações em anéis orbitais à volta de um núcleo de vidro nas cores do papel de parede.',
      images: [
        { alt: 'Lançador do Atom sobre o papel de parede de aurora boreal: ícones de aplicações num anel à volta de um núcleo de vidro, com tons verdes' },
      ],
    },
    {
      title: 'Papel de parede claro, UI clara',
      text: 'Papéis de parede luminosos mudam automaticamente toda a shell e o vidro para modo claro.',
      images: [
        { alt: 'Lançador do Atom em modo claro sobre uma floresta com nevoeiro: anel e núcleo de vidro claro' },
      ],
    },
    {
      title: 'Ilhas de vidro',
      text: 'Ilhas adaptativas na margem do ecrã que acompanham o tema e acoplam sob janelas maximizadas.',
      images: [
        { alt: 'As ilhas de indicadores, estado e relógio em vidro escuro sobre o papel de parede de aurora boreal', label: 'Aurora · vidro escuro' },
        { alt: 'As mesmas ilhas em vidro claro sobre a floresta com nevoeiro', label: 'Floresta · vidro claro' },
      ],
    },
    {
      title: 'Widgets a combinar',
      text: 'Relógio, data e meteorologia na paleta ativa, com o Clawd junto ao Claude Code.',
      images: [
        { alt: 'O relógio de ecrã, data e meteorologia sobre um cume nevado, com uma pequena criatura em pixel art no topo' },
      ],
    },
    {
      title: 'Void, para céus noturnos',
      text: 'Papéis de parede quase negros ativam o Void: tons prateados e vidro discreto.',
      images: [
        { alt: 'Atom Desktop sobre a Via Láctea acima de arcos rochosos, com ilhas cinzento-prateadas' },
      ],
    },
    {
      title: 'Soft, para céus claros',
      text: 'Tons azul-lavanda retirados de um cume nevado, aplicados a cada ilha.',
      images: [
        { alt: 'Atom Desktop sobre um cume nevado acima das nuvens, com detalhes azul-lavanda' },
      ],
    },
  ],
  features: [
    {
      title: 'Tema a partir do papel de parede',
      text: 'Paletas OKLab por ecrã com cinco estilos no KDE, molduras, terminais, VS Code, Zen, login e iluminação do teclado.',
    },
    {
      title: 'Ilhas de vidro e painel adaptativo',
      text: 'Ilhas no ecrã ativo que acoplam sob janelas maximizadas, com todos os pop-ups num só painel.',
    },
    {
      title: 'Sete materiais de superfície',
      text: 'Solid, Satin, Aurora, Sanded glass, Blur, Clear e Liquid glass (shader GPU sem consumo em repouso).',
    },
    {
      title: 'Dois lançadores',
      text: 'Anéis orbitais ou linhas Simplified, partilhando a mesma página Tema.',
    },
    {
      title: 'Módulos opcionais',
      text: 'Indicadores do Claude e Gemini, além dos seus próprios módulos.',
    },
    {
      title: 'Todos os ecrãs, qualquer disposição',
      text: 'Monitores identificados por EDID ao ligar; a escala adapta-se ao DPI e distância de cada ecrã.',
    },
    {
      title: 'Finder',
      text: 'Substitui o KRunner por uma placa de pesquisa fosca sobre as janelas.',
    },
    {
      title: 'Atualizações seguras',
      text: 'Canais stable, beta ou alpha com cópias de segurança e reversão automática em caso de falha.',
    },
    {
      title: 'Comando e teclado no ecrã',
      text: 'Controle todo o sistema com um comando de jogos e teclado no ecrã adaptado ao tema.',
    },
  ],
  releases: [
    {
      version: '1.1.4',
      date: '2026-11-29',
      highlights: [
        'Corrigido o botão de tiling na ilha de estado.',
        'As barras Liquid e Aurora acompanham agora o vidro acoplado sob janelas maximizadas.',
        'O Clawd mantém-se assente no topo da ilha acoplada durante as transições.',
      ],
    },
    {
      version: '1.1.3',
      date: '2026-11-29',
      highlights: ['Rolar sobre o botão do lançador na barra já não muda o papel de parede acidentalmente.'],
    },
    {
      version: '1.1.2',
      date: '2026-11-25',
      highlights: [
        'Biblioteca única de 7 materiais partilhada entre lançador, ilhas e pop-ups.',
        'Módulos opcionais: indicadores independentes de Claude e Gemini, além de módulos próprios.',
        'Lançador e login mais rápidos; correções na página Tema e no acoplamento.',
      ],
    },
    {
      version: '1.1.1',
      date: '2026-11-23',
      highlights: [
        'Anéis orbitais contínuos em todas as páginas do lançador.',
        'Indicações de controlo adaptadas ao dispositivo e correção de foco no lançador.',
        'Cópias de segurança, reversão e memorização do canal melhoradas no atualizador.',
      ],
    },
    {
      version: '1.1.0',
      date: '2026-11-23',
      highlights: [
        'Atom Manager: versão, atualizações, diagnósticos e detalhes da máquina num só sítio.',
        'Canais de versões com reversão automática e instalador numa só linha.',
        'Página Tema redesenhada e dois estilos de lançador.',
      ],
    },
    {
      version: '1.0.0',
      date: '2026-11-15',
      highlights: ['Primeira versão: tema guiado pelo papel de parede em todos os ecrãs, com shell própria.'],
    },
  ],
  install: [
    {
      label: 'Instalação numa linha',
      intro: 'Verifica o Plasma em Wayland, instala os pacotes em falta num só pedido e obtém a versão mais recente do canal.',
      steps: [
        { title: 'Executar o instalador' },
        { title: 'Terminar e voltar a iniciar sessão', text: 'O Plasma carrega a nova shell no início de sessão seguinte.' },
        { title: 'Concluir e aplicar um papel de parede' },
      ],
    },
    {
      label: 'Inspecionar primeiro',
      intro: 'Clone, pré-visualize as alterações em dry run e depois instale. Seguro para repetir; comandos root são mostrados para executar manualmente.',
      steps: [
        { title: 'Clonar o repositório' },
        { title: 'Pré-visualizar e instalar' },
        { title: 'Terminar sessão, voltar a entrar e concluir' },
        {
          title: 'Clones de programador',
          text: 'Qualquer branch além de `atom-release` nunca é alterado automaticamente. Use `rice.py update` para ver os comandos.',
        },
      ],
    },
  ],
  requirements: [
    { label: 'Ambiente de trabalho', items: ['KDE Plasma 6.8', 'Sessão Wayland'] },
    {
      label: 'Pacotes necessários',
      items: ['Python 3 (Pillow, numpy, dbus-python, PyGObject)', 'ImageMagick', 'Panel Colorizer'],
    },
    {
      label: 'Compilar o módulo nativo',
      items: ['CMake e Ninja', 'Compilador C++20', 'qt6-declarative', 'libdbusmenu-lxqt'],
    },
    {
      label: 'Opcional',
      items: [
        'Krohnkite (auto-tiling)',
        'Darkly, Klassy e KWin better-blur-dx',
        'Limine, Plymouth e Plasma Login Manager (arranque e login)',
        'python-icalendar (Google Calendar no pop-up)',
        'Claude Code ou Gemini CLI (módulos de utilização)',
      ],
    },
  ],
  tested: [
    'Usado diariamente em CachyOS (Arch) com KDE Plasma 6.8 em Wayland num portátil + dois monitores externos.',
    'Gestão de ecrãs coberta por testes automatizados em mais de 20 disposições simuladas.',
  ],
  limitations: [
    'Cada versão suporta uma gama específica do Plasma — o instalador verifica antes de alterar ficheiros.',
    'Apenas Wayland (sem suporte para X11).',
    'Iluminação do teclado requer um portátil ASUS (`asusd`) ou teclado Razer.',
    'Outras distribuições não estão testadas: o instalador lista os pacotes para instalação manual.',
  ],
  troubleshooting: [
    {
      q: 'Algo não parece certo após instalar ou atualizar',
      a: 'Execute `rice.py doctor` (ao lado) ou abra Health no Atom Manager — indica logo o que corrigir.',
    },
    {
      q: 'O ambiente de trabalho não regressou após atualizar',
      a: 'O atualizador deteta falhas no arranque e reverte automaticamente para o branch de cópia guardado antes.',
    },
    {
      q: 'Ecrãs sobrepostos ou com escala errada',
      a: 'Execute o corretor de ecrãs para detetar os monitores e reparar a disposição.',
    },
    {
      q: 'Falta uma funcionalidade',
      a: 'As funcionalidades opcionais ativam-se assim que as dependências existem. Use `rice.py doctor` para ver o que falta.',
    },
    {
      q: 'Reportar um erro',
      a: 'Abra Atom Manager → This machine → Copy for a bug report e cole num novo issue no GitHub.',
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
    { label: 'Colocar uma questão', text: 'Instalação, compatibilidade ou utilização.' },
    { label: 'Ver issues abertos', text: 'Veja o que já é conhecido e o que está em curso.' },
  ],
  cta: {
    title: 'Torne o ambiente de trabalho seu.',
    text: 'Instale num minuto ou fale com a equipa da ViVia.',
  },
};

export default projectPt;

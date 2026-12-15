/** European Portuguese overrides for Atom; merged onto atom.ts by lib/projects.ts. */
import type { DeepPartial } from '../../i18n/index';
import type { Project } from '../../lib/projects';

const projectPt: DeepPartial<Project> = {
  kind: 'Shell de ambiente de trabalho sobre o KDE Plasma',
  shortKind: 'Shell para o KDE Plasma',
  tagline: 'Shell própria e temas guiados pelo papel de parede para KDE Plasma.',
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
    alt: 'Um ambiente de trabalho Atom Desktop com aurora boreal sobre uma cordilheira, com ilhas Liquid Glass na margem inferior',
  },
  spotlights: [
    {
      title: 'Lançador orbital',
      text: 'Aplicações fixadas, jogos e recentes dispostos em três anéis orbitais contínuos à volta de um núcleo de vidro luminoso.',
      images: [
        {
          alt: 'Lançador orbital do Atom Desktop sobre a aurora boreal: três anéis concêntricos de aplicações Pinned, Play e Recent à volta de um núcleo de vidro verde',
        },
      ],
    },
    {
      title: 'Lançador Simplified e jogos',
      text: 'Mude em direto para linhas de mosaicos com banner principal, capas dos jogos da Steam e lançadores num só ecrã.',
      images: [
        {
          alt: 'Lançador Simplified do Atom Desktop com uma linha de aplicações fixadas acima das capas verticais dos jogos da Steam sobre fundo fosco',
        },
      ],
    },
    {
      title: 'Estúdio de papéis de parede por cor',
      text: 'A sua coleção ordenada automaticamente pelo tom OKLab extraído, com filtros de estilo, mapa dos ecrãs e pesquisa online integrada.',
      images: [
        {
          alt: 'Página Tema de papéis de parede do Atom com grelha ordenada por cor, pontos de destaque, filtros de estilo e mini mapa dos ecrãs à esquerda',
        },
      ],
    },
    {
      title: 'Sete materiais de superfície',
      text: 'Combine livremente Solid, Satin, malha Aurora, Sanded glass, Blur, Clear e Liquid glass (shader GPU a 0% em repouso) entre lançador e ilhas.',
      images: [
        {
          alt: 'Página Tema do Lançador do Atom com seletor entre Simplified e Atom, controlo de tamanho e galeria 4 por 2 com pré-visualizações dos sete materiais',
        },
      ],
    },
    {
      title: 'Atom Settings e mapa de ecrãs',
      text: 'As definições do sistema do KDE alojadas no vidro do Atom, com mapa interativo multi-monitor e reversão automática em 15 segundos.',
      images: [
        {
          alt: 'Janela Atom Settings em vidro translúcido sobre a aurora boreal, exibindo dois monitores lado a lado no mapa de Configuração de Ecrãs',
        },
      ],
    },
    {
      title: 'Funcionalidades nativas em três níveis',
      text: 'Ative auto-tiling, ilhas de vidro, iluminação do teclado, poupança de bateria, arranque/login, comando e modo TV como Auto, On ou Off.',
      images: [
        {
          alt: 'Página Features do Atom Settings com as nove capacidades nativas do ambiente de trabalho, estado detetado e botões Auto, On e Off',
        },
      ],
    },
    {
      title: 'Finder flutuante em vidro',
      text: 'Substitui o KRunner por uma barra de pesquisa fosca sobre as janelas abertas para abrir aplicações, definições e cálculos.',
      images: [
        {
          alt: 'Placa de pesquisa fosca Finder do Atom flutuando sobre janelas abertas do Konsole e Dolphin com resultados instantâneos de aplicações e definições',
        },
      ],
    },
    {
      title: 'Aplicações com tema, tiling e barra acoplada',
      text: 'Terminais, Dolphin, desfoque e molduras arredondadas em gradiente acompanham o papel de parede; janelas maximizadas fundem as ilhas numa barra contínua.',
      images: [
        {
          alt: 'Janelas lado a lado do Konsole e Dolphin translúcidos com molduras arredondadas em gradiente verde e rosa sobre a aurora boreal e ilhas Liquid Glass abaixo',
        },
      ],
    },
    {
      title: 'Ilhas de vidro adaptativas e indicadores IA',
      text: 'Ilhas na margem do ecrã ativo em vidro escuro ou claro automático, com o Clawd no topo, ondas gravitacionais do Gemini, anéis de hardware e tiling.',
      images: [
        {
          alt: 'Ilhas Liquid Glass de indicadores, estado e relógio em modo escuro sobre a aurora boreal com o Clawd no topo, anel Claude, ondas do Gemini e botão de tiling',
          label: 'Aurora · Liquid glass escuro',
        },
        {
          alt: 'As mesmas ilhas Liquid Glass em modo claro nítido sobre um campo de neve iluminado com ícones escuros e biséis de vidro',
          label: 'Neve · Liquid glass claro',
        },
      ],
    },
    {
      title: 'Painéis Liquid Glass adaptativos',
      text: 'Papéis de parede luminosos mudam toda a shell para modo claro; um único painel morphing cresce de qualquer ilha com refração ótica de Snell.',
      images: [
        {
          alt: 'Atom Desktop em modo claro sobre um campo de neve ao nascer do sol com o painel Calendário e Agenda em Liquid Glass a refratar o horizonte no bisel superior',
        },
      ],
    },
    {
      title: 'Módulos opcionais: Claude, Gemini e Voz',
      text: 'Ligue ou desligue Claude + Clawd, Gemini, Assistente de Voz local (vozes Kokoro e Supertonic) e alertas de atualização, ou adicione os seus.',
      images: [
        {
          alt: 'Página Misc Modules do Atom sobre fundo sedoso Aurora com cartões de configuração para Claude + Clawd, estilos de estrela do Gemini e vozes do Assistente de Voz',
        },
      ],
    },
    {
      title: 'Notificações e indicadores na ilha',
      text: 'Cartões de notificação foscos surgem diretamente da ilha de estado e deixam indicadores discretos das aplicações na barra.',
      images: [
        {
          alt: 'Dois cartões de notificação foscos do Atom Desktop empilhados sobre a ilha de estado na aurora boreal, com indicador correspondente na barra',
        },
      ],
    },
    {
      title: 'Comando de jogos e teclado no ecrã',
      text: 'Controle todo o ambiente a partir de um comando de jogos, com indicações de botões em direto e teclado QWERTY adaptado à paleta ativa.',
      images: [
        {
          alt: 'Teclado QWERTY no ecrã do Atom Desktop sobre um cume nevado com destaque azul-lavanda e legendas de comando de jogos na margem inferior',
        },
      ],
    },
    {
      title: 'Atom Manager e atualizações seguras',
      text: 'Escolha canais Estável, Beta ou Alpha, leia as notas de versão, corra diagnósticos e conte com reversão automática em caso de falha.',
      images: [
        {
          alt: 'Vista Updates do Atom Manager sobre fundo Sanded glass de dunas mostrando o Atom Desktop 1.2.0, seletor de canais Estável, Beta e Alpha e novidades da versão',
        },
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
      title: 'Atom Settings',
      text: 'Definições do KDE no vidro do Atom com mapa de ecrãs interativo.',
    },
    {
      title: 'Módulos opcionais',
      text: 'Claude + Clawd, Gemini, Assistente de Voz, atualizações e módulos próprios.',
    },
    {
      title: 'Finder',
      text: 'Substitui o KRunner por uma placa de pesquisa fosca sobre as janelas.',
    },
    {
      title: 'Comando e teclado no ecrã',
      text: 'Controle todo o sistema com um comando de jogos e teclado no ecrã adaptado ao tema.',
    },
    {
      title: 'Atualizações seguras',
      text: 'Canais stable, beta ou alpha com cópias de segurança e reversão automática em caso de falha.',
    },
    {
      title: 'Todos os ecrãs, qualquer disposição',
      text: 'Monitores identificados por EDID ao ligar; a escala adapta-se ao DPI e distância de cada ecrã.',
    },
    {
      title: 'Modo foco TV',
      text: 'Mantém apenas a TV acesa enquanto guarda as janelas dos restantes ecrãs; ao desligar ou desconectar, tudo regressa ao lugar exato.',
    },
    {
      title: 'Assistente de Voz local e Horizon',
      text: 'Ative por voz em qualquer lugar com reconhecimento local na CPU, ferramentas Claude Code e o filamento Horizon na barra superior.',
    },
    {
      title: 'Arranque, login e luzes do teclado',
      text: 'Leve a paleta de cada ecrã ao Limine, Plymouth, Plasma Login Manager e teclados ASUS ou Razer compatíveis.',
    },
  ],
  releases: [
    {
      version: '1.2.0',
      date: '2026-12-07',
      highlights: [
        'O Atom Plasma passa a Atom Desktop, com o comando `atom` e arquitetura modular em três níveis (Core, Native, Optional).',
        'Novo Atom Settings para as páginas KCM do KDE no vidro do Atom, com mapa interativo de ecrãs e reversão em 15 segundos.',
        'Novo modo foco TV (`tv-focus on|off`) que guarda e restaura a disposição multi-monitor e cada janela.',
        'Novo Assistente de Voz local opcional na CPU com vozes Kokoro/Supertonic e filamento Horizon na barra superior.',
      ],
    },
    {
      version: '1.1.5',
      date: '2026-12-02',
      highlights: [
        'Controlo de tamanho da barra por ecrã (`This screen`) em Tema → Desktop.',
        'O KRunner abre agora um Finder flutuante em vidro diretamente sobre as janelas abertas.',
        'Cursor de pesquisa alinhado e ícones de resultados em tamanho nítido completo.',
      ],
    },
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
        'Claude Code ou Gemini CLI (módulos de utilização e voz)',
      ],
    },
  ],
  tested: [
    'Usado diariamente em CachyOS (Arch) com KDE Plasma 6.8 em Wayland num portátil + dois monitores externos.',
    'Gestão de ecrãs coberta por testes automatizados em mais de 20 disposições simuladas.',
  ],
  limitations: [
    'Cada versão suporta uma gama específica do Plasma, e o instalador verifica a compatibilidade antes de alterar ficheiros.',
    'Apenas Wayland (sem suporte para X11).',
    'Iluminação do teclado requer um portátil ASUS (`asusd`) ou teclado Razer.',
    'Outras distribuições não estão testadas: o instalador lista os pacotes para instalação manual.',
  ],
  troubleshooting: [
    {
      q: 'Algo não parece certo após instalar ou atualizar',
      a: 'Execute `rice.py doctor` (ao lado) ou abra Health no Atom Manager para ver o que corrigir primeiro.',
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
    title: 'Instalar o Atom Desktop',
    text: 'Comece num minuto no KDE Plasma 6.8 ou fale com a equipa da ViVia.',
  },
};

export default projectPt;

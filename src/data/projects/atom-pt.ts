/** European Portuguese overrides for Atom Desktop 2.0; merged onto atom.ts by lib/projects.ts. */
import type { DeepPartial } from '../../i18n/index';
import type { Project } from '../../lib/projects';

const projectPt: DeepPartial<Project> = {
  kind: 'Shell de ambiente de trabalho sobre o KDE Plasma',
  shortKind: 'Shell para o KDE Plasma',
  tagline: 'Barra própria, vidro líquido em direto e temas guiados pelo papel de parede para KDE Plasma.',
  question: 'Um ambiente moldado pelo seu papel de parede.',
  highlight: 'papel de parede.',
  summary:
    'Barra própria do Atom com editor em direto, materiais e shaders por ecrã, dois lançadores, Centro de Controlo, Game Keeper e Atom Settings no KDE Plasma — tudo com o tema do papel de parede de cada ecrã.',
  description:
    'O Atom Desktop é uma shell de ambiente de trabalho construída sobre o KDE Plasma: contentor de barra próprio e Editor da Barra em direto (sem Panel Colorizer), Liquid Glass em direto no KWin e shaders GLSL por ecrã, lançadores orbital e simplificado, Centro de Controlo redesenhado, Game Keeper e Atom Settings. Gratuito e de código aberto.',
  card: 'Uma shell de ambiente de trabalho sobre o KDE Plasma: barra própria com editor em direto, materiais de vidro e shaders por ecrã, dois lançadores e definições — tudo guiado pelo papel de parede.',
  statement: [
    'Cada ecrã tem o seu próprio papel de parede e materiais.',
    'O Atom desenha a sua própria barra, extrai uma paleta OKLab por ecrã e aplica vidro KWin em direto nas barras, lançadores, janelas, login e luzes.',
  ],
  statusLabel: 'Alpha',
  channel: 'Alpha (Beta e Estável vazios por agora)',
  compatibility: 'KDE Plasma 6.8 em Wayland',
  cover: {
    alt: 'Atom Desktop 2.0 com aurora boreal sobre uma cordilheira, com as ilhas Liquid Glass da barra própria do Atom na margem inferior e o relógio inteligente no topo',
  },
  spotlights: [
    {
      title: 'Barra própria do Atom e editor em direto',
      text: 'Substitui o painel do KDE e o Panel Colorizer pelo contentor de barra do Atom e por um showroom de edição em ecrã inteiro: arraste widgets e ilhas, guarde extras na reserva, escolha estilos de barra em plugin e materiais, desfaça/refaça ou controle com teclado e comando.',
      images: [
        {
          alt: 'Editor da Barra do Atom Desktop em ecrã inteiro sobre a aurora boreal com a prateleira de Widgets à esquerda, pré-visualização das margens do ecrã ao centro, painel Estilo e Material incluindo o shader personalizado Ember à direita e a barra de cinco ilhas em baixo',
        },
      ],
    },
    {
      title: 'Materiais por ecrã e plugins de shader',
      text: 'Escolha materiais independentes para a barra, o lançador e as janelas de cada ecrã — sete incluídos mais shaders GLSL próprios (`atom material add`, como o Ember) com controlos em direto.',
      images: [
        {
          alt: 'Página Materiais do Atom mostrando os seletores Tudo, Barra, Lançador e Janelas acima das pré-visualizações em direto de Solid, Satin, Aurora, Sanded glass, Blur, Liquid glass, Clear e do plugin de shader Ember marcado como Yours',
        },
      ],
    },
    {
      title: 'Lançador orbital',
      text: 'Aplicações fixadas, jogos e recentes em anéis orbitais contínuos à volta de um núcleo de vidro luminoso, com seletores de foco Fade, Glide ou personalizados.',
      images: [
        {
          alt: 'Lançador orbital do Atom Desktop sobre a aurora boreal: anéis concêntricos de aplicações Pinned, Play e Recent à volta de um núcleo de vidro verde',
        },
      ],
    },
    {
      title: 'Lançador Simplified e jogos',
      text: 'Mude em direto para linhas de mosaicos com marca de água em destaque, capas verticais da Steam e lançadores prontos para teclado e comando.',
      images: [
        {
          alt: 'Lançador Simplified do Atom Desktop com uma linha de aplicações fixadas acima das capas verticais dos jogos da Steam e lançadores sobre fundo fosco',
        },
      ],
    },
    {
      title: 'Estúdio de papéis de parede por cor',
      text: 'A sua coleção ordenada por tom OKLab com filtros de estilo, pré-visualização clara/escura ao passar o cursor, mini mapa dos ecrãs e pesquisa online integrada.',
      images: [
        {
          alt: 'Estúdio de Papéis de Parede do Atom com grelha ordenada por cor de doze fotografias, pontos de destaque, filtros de estilo e pré-visualização em modo claro ao passar por cima de Snowfield',
        },
      ],
    },
    {
      title: 'Liquid Glass em direto e materiais de janelas',
      text: 'O efeito KWin `atom_glass` do Atom aplica vidro ótico em direto e transições suaves de papel de parede por baixo de terminais translúcidos, Dolphin e molduras em gradiente.',
      images: [
        {
          alt: 'Janelas lado a lado do Konsole a executar atom bar, atom material e atom modules list junto ao Dolphin com vidro líquido em direto e molduras arredondadas em gradiente verde e rosa sobre a aurora boreal',
        },
      ],
    },
    {
      title: 'Ilhas adaptativas e indicadores IA',
      text: 'Ilhas na margem do ecrã ativo em Liquid Glass escuro ou claro automático, com o Clawd no topo, ondas gravitacionais do Gemini, anéis multi-GPU amigos da bateria e tiling.',
      images: [
        {
          alt: 'Ilhas Liquid Glass da barra do Atom em modo escuro sobre a aurora boreal com o Clawd no topo, anel Claude, ondas do Gemini, anéis CPU/RAM/GPU e botão de tiling',
          label: 'Aurora · Liquid glass escuro',
        },
        {
          alt: 'As mesmas ilhas Liquid Glass em modo claro nítido sobre um campo de neve iluminado com ícones escuros e biséis de vidro refrativo',
          label: 'Neve · Liquid glass claro',
        },
      ],
    },
    {
      title: 'Centro de Controlo redesenhado e Foco TV',
      text: 'Cartões agrupados para atalhos rápidos, brilho por monitor, A reproduzir, misturador de Som por aplicação com vários fluxos, Assistente de Voz e botão Foco TV.',
      images: [
        {
          alt: 'Centro de Controlo redesenhado do Atom sobre dunas ao nascer do sol mostrando Wi-Fi, Bluetooth, Assistente de Voz, controlos de brilho para vários ecrãs, A reproduzir e misturador de Som por aplicação',
        },
      ],
    },
    {
      title: 'Painéis Liquid Glass adaptativos',
      text: 'Papéis de parede luminosos mudam toda a shell para modo claro; um único painel morphing cresce de qualquer ilha com refração ótica em direto e relógio inteligente.',
      images: [
        {
          alt: 'Atom Desktop em modo claro sobre um campo de neve ao nascer do sol com o painel Calendário e Agenda em Liquid Glass em direto e tipografia escura nítida no relógio',
        },
      ],
    },
    {
      title: 'Finder flutuante em vidro',
      text: 'Substitui o KRunner por uma placa de pesquisa fosca diretamente sobre as janelas abertas para aplicações, definições, ficheiros, área de transferência e cálculos.',
      images: [
        {
          alt: 'Placa de pesquisa fosca Finder do Atom flutuando sobre janelas abertas do Konsole e Dolphin com resultados instantâneos de aplicações e definições',
        },
      ],
    },
    {
      title: 'Notificações e indicadores na ilha',
      text: 'Cartões de notificação surgem da ilha de estado com o material das janelas do ecrã e deixam indicadores discretos das aplicações na barra até serem lidos.',
      images: [
        {
          alt: 'Dois cartões de notificação foscos do Atom Desktop empilhados sobre a ilha de estado na aurora boreal, com indicadores correspondentes na barra',
        },
      ],
    },
    {
      title: 'Atom Settings e mapa de ecrãs',
      text: 'Todas as entradas de definições do KDE abrem no Atom Settings com o vidro das janelas, mapa interativo multi-monitor e reversão automática em 15 segundos.',
      images: [
        {
          alt: 'Janela Atom Settings em vidro translúcido sobre a aurora boreal, exibindo dois monitores lado a lado no mapa de Configuração de Ecrãs',
        },
      ],
    },
    {
      title: 'Funcionalidades nativas em três níveis',
      text: 'Ative auto-tiling, luzes do teclado, poupança de bateria, temas de arranque/login, Game Keeper, Foco TV, efeito Profundidade e iluminação Room como Auto, On ou Off — sem Panel Colorizer.',
      images: [
        {
          alt: 'Página Features do Atom Settings com os nove módulos nativos incluindo Tiling, Keyboard lights, Battery saver, Boot e Login themes, Game Keeper, TV Focus, Depth effect e Room com controlos Auto, On e Off',
        },
      ],
    },
    {
      title: 'Menu em jogo e afinação Game Keeper',
      text: 'Mantenha Guide ou prima Meta+Esc sobre qualquer jogo para ver telemetria GPU/VRAM, modo ponteiro, ferramentas de jogo, forçar saída, vigilância da cache Steam/Proton e painel lateral.',
      images: [
        {
          alt: 'Menu de sobreposição do Game Keeper centrado sobre um jogo escurecido com capa do jogo, temperatura da GPU, VRAM e oito mosaicos prontos para comando de Retomar até Forçar saída',
        },
      ],
    },
    {
      title: 'Teclado completo de portátil no ecrã',
      text: 'Controle todo o ambiente por comando de jogos ou ponteiro com disposição XKB completa de portátil (Esc, F1–F12, navegação, setas), modificadores fixáveis e legendas do comando.',
      images: [
        {
          alt: 'Teclado QWERTY completo de portátil do Atom Desktop sobre um cume nevado com Esc, F1 a F12, Home/End/PgUp/PgDn, setas, modificadores fixáveis e legendas do comando',
        },
      ],
    },
    {
      title: 'Módulos opcionais: Claude, Gemini e Voz',
      text: 'Ligue ou desligue Claude + Clawd, Gemini, Assistente de Voz local (Parakeet ASR, verificação de voz, vozes Kokoro e Supertonic) e alertas de atualização, ou adicione os seus.',
      images: [
        {
          alt: 'Página Misc Modules do Atom sobre fundo sedoso Aurora com cartões de configuração para Claude + Clawd, estilos de estrela do Gemini e vozes e idiomas do Assistente de Voz',
        },
      ],
    },
    {
      title: 'Atom Manager e canal Alpha',
      text: 'Gestor integrado de versões e canais (apenas Alpha enquanto o Atom evolui diariamente, com Beta e Estável marcados como vazios), diagnósticos e reversão automática em caso de falha.',
      images: [
        {
          alt: 'Vista Updates do Atom Manager sobre fundo Sanded glass de dunas mostrando o Atom Desktop 2.0.0-alpha.2, canal Alpha ativo com Beta e Estável vazios e novidades da 2.0',
        },
      ],
    },
  ],
  features: [
    {
      title: 'Tema a partir do papel de parede',
      text: 'Paletas OKLab por ecrã com cinco estilos no KDE, molduras, terminais, VS Code, Zen, login e iluminação.',
    },
    {
      title: 'Barra própria do Atom e editor',
      text: 'Contentor de painel próprio (`com.viviatech.bar`) com editor em ecrã inteiro e estilos de barra em plugin — sem Panel Colorizer.',
    },
    {
      title: 'Materiais por ecrã e shaders próprios',
      text: 'Materiais independentes para barra, lançador e janelas por ecrã, sete incluídos, KWin `atom_glass` em direto e plugins GLSL.',
    },
    {
      title: 'Dois lançadores',
      text: 'Anéis orbitais ou linhas Simplified, partilhando o mesmo estúdio Tema.',
    },
    {
      title: 'Centro de Controlo redesenhado',
      text: 'Cartões agrupados de Som (vários fluxos por app), brilho por ecrã, multimédia, atalhos, Foco TV e sub-páginas compactas.',
    },
    {
      title: 'Atom Settings',
      text: 'Todas as entradas de definições do KDE abrem no Atom Settings com mapa de ecrãs interativo.',
    },
    {
      title: 'Game Keeper e teclado de portátil no ecrã',
      text: 'Menu em jogo, afinação de cache Steam/Proton, painel lateral de jogos, navegação por comando e teclado completo de portátil.',
    },
    {
      title: 'Módulos opcionais',
      text: 'Claude + Clawd, Gemini, Assistente de Voz, atualizações e módulos próprios.',
    },
    {
      title: 'Finder e atualizações seguras',
      text: 'Finder flutuante em vidro sobre as janelas e Atom Manager com reversão automática em caso de falha.',
    },
    {
      title: 'Estilos de barra, shaders e seletores em plugin',
      text: 'Estenda o Atom sem mexer no Core: adicione estilos de barra em `~/.config/atom-plasma/bar-styles/`, compile shaders GLSL com `atom material add`, crie seletores de foco (`Fade`, `Glide` ou o seu `Motion.qml`) ou junte módulos autónomos.',
    },
    {
      title: 'Todos os ecrãs, qualquer disposição e pastas de excesso',
      text: 'Monitores identificados por EDID ao ligar, escala adaptada ao DPI e distância, painéis KDE criados por si ficam intactos (`atom bar convert` é opcional) e ícones a mais recolhem-se numa pasta em ecrãs estreitos.',
    },
    {
      title: 'Relógio inteligente e efeito Profundidade opcional',
      text: 'Lê a textura, sujeitos e brilho do papel de parede para escolher um sítio calmo, aplica um halo fosco sem borda só quando precisa e opcionalmente coloca o primeiro plano à frente dos dígitos com Depth Anything V2 Small local (~78 MB).',
    },
    {
      title: 'Anéis multi-GPU amigos da bateria',
      text: 'Deteta automaticamente GPUs NVIDIA, AMD e Intel, deixa GPUs dedicadas adormecidas em portáteis e permite um anel para a GPU mais ocupada ou um por GPU.',
    },
    {
      title: 'Todas as definições do KDE numa só janela',
      text: 'Atalhos do Centro de Controlo, botões «Configurar…» de widgets, pesquisa do lançador e regras de janelas abrem numa única janela do Atom Settings; páginas de tema abrem diretamente no estúdio Tema.',
    },
    {
      title: 'Assistente de Voz local e filamento Horizon',
      text: 'Reconhecimento de fala Parakeet TDT 0.6B v3 na CPU (25 idiomas), cancelamento de eco WebRTC no PipeWire, palavra de ativação própria, verificação de voz 3D-Speaker, continuações naturais, paragem silenciosa, vozes Kokoro/Supertonic, tarefas no T3 Code e luz Horizon mesmo sobre ecrã inteiro.',
    },
    {
      title: 'Arranque, login, teclado e iluminação Room genérica',
      text: 'Leve a paleta de cada ecrã ao Limine, Plymouth, Plasma Login Manager, teclados ASUS ou Razer compatíveis e luzes inteligentes da divisão (`room.json`).',
    },
  ],
  releases: [
    {
      version: '2.0.0-alpha.2',
      date: '2026-12-19',
      channel: 'alpha',
      highlights: [
        'Limpeza após a transição da barra 2.0: código morto e utilitários antigos removidos, e teste do atualizador corrigido para CI.',
      ],
    },
    {
      version: '2.0.0-alpha.1',
      date: '2026-12-19',
      channel: 'alpha',
      highlights: [
        'A barra própria do Atom (`com.viviatech.bar`) substitui o painel do KDE + Panel Colorizer (já pode desinstalar `plasma6-applets-panel-colorizer`), com Editor da Barra em ecrã inteiro (`Edit Taskbar…` / `atom bar edit`), estilos de barra em plugin e `atom bar convert --undo`.',
        'Materiais independentes em 3 partes por ecrã (`taskbar`, `launcher`, `windows`), plugins de shader GLSL (`atom material add`, ex. `Ember`) com controlos em direto, Liquid Glass em direto no KWin (`pkg/atom-glass`), materiais sob janelas e transições suaves de papel de parede.',
        'Centro de Controlo redesenhado (Som agrupado com vários fluxos por app, brilho multi-monitor, cartão Room, botão Foco TV e sub-páginas compactas) e todas as entradas de definições do KDE encaminhadas para o Atom Settings.',
        'Game Keeper integrado com afinação Steam/Proton, menu de sobreposição em jogo por comando, painel lateral e teclado completo de portátil no ecrã (Esc, F1–F12, navegação, setas e modificadores fixáveis).',
        'Relógio inteligente com posicionamento calmo, halo fosco sem borda e efeito Profundidade opcional; anéis multi-GPU amigos da bateria; seletores Fade/Glide em plugin; e Assistente de Voz com continuações, verificação de voz, paragem silenciosa e Horizon sobre ecrã inteiro.',
        'Canal apenas Alpha por agora: o Atom evolui todos os dias, pelo que Beta e Estável ficam vazios até estabilizar (as tags pré-2.0 foram retiradas a 2026-12-19).',
      ],
    },
  ],
  install: [
    {
      label: 'Instalação numa linha',
      intro:
        'Verifica o KDE Plasma 6.8 em Wayland, instala os pacotes em falta num só pedido, compila os módulos nativos (`atom-native`, `atom-glass`, `atom-settings`, `atom-pad-im`) e segue o canal Alpha por omissão.',
      steps: [
        { title: 'Executar o instalador' },
        { title: 'Terminar e voltar a iniciar sessão', text: 'O Plasma carrega a barra própria do Atom, o efeito KWin `atom_glass` em direto e a shell na sessão seguinte.' },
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
          title: 'Clones de programador e CLI da barra',
          text: 'Qualquer branch além de `atom-release` nunca é alterado automaticamente. Use `atom bar edit` para abrir o Editor da Barra em direto ou `atom update` para ver os comandos.',
        },
      ],
    },
  ],
  requirements: [
    { label: 'Ambiente de trabalho', items: ['KDE Plasma 6.8', 'Sessão Wayland'] },
    {
      label: 'Pacotes necessários',
      items: ['Python 3 (Pillow, numpy, dbus-python, PyGObject, evdev)', 'ImageMagick'],
    },
    {
      label: 'Compilação nativa (sem root)',
      items: [
        'CMake, Ninja e compilador C++20/23',
        'qt6-declarative e libdbusmenu-lxqt',
        'Cabeçalhos KWin 6 e KF6 kcmutils (para `atom-glass` e `atom-settings`)',
      ],
    },
    {
      label: 'Opcional',
      items: [
        'Krohnkite (auto-tiling)',
        'Darkly e Klassy (janelas translúcidas e molduras arredondadas em gradiente)',
        'Steam e `/dev/uinput` (afinação Game Keeper, menu em jogo e teclado por comando)',
        'Limine, Plymouth e Plasma Login Manager (arranque e login)',
        'python-icalendar (Google Calendar no painel do relógio)',
        'Claude Code, Gemini CLI ou T3 Code (módulos de utilização IA e Assistente de Voz local)',
      ],
    },
  ],
  tested: [
    'Usado diariamente em CachyOS (Arch) com KDE Plasma 6.8 em Wayland num portátil, monitores externos e uma TV de sala.',
    'Validado por mais de 548 testes automatizados em Python, QML e KWin aninhado, além de mais de 20 disposições multi-monitor simuladas.',
  ],
  limitations: [
    'Apenas Alpha por agora: o Atom Desktop muda todos os dias enquanto a 2.0 amadurece, pelo que os canais Beta e Estável ficam vazios até ficar polido.',
    'Cada versão suporta uma gama específica do Plasma, e o instalador verifica a compatibilidade antes de alterar ficheiros.',
    'Apenas Wayland (sem suporte para X11).',
    'Iluminação do teclado requer um portátil ASUS (`asusd`) ou teclado Razer.',
    'Outras distribuições não estão testadas: o instalador lista os pacotes para instalação manual.',
  ],
  troubleshooting: [
    {
      q: 'Algo não parece certo após instalar ou atualizar',
      a: 'Execute `atom doctor` (ao lado) ou abra Health no Atom Manager para verificar o efeito `atom_glass`, a barra e as dependências.',
    },
    {
      q: 'Atualizar de pré-2.0 ou converter um painel KDE',
      a: 'As barras Atom pré-2.0 migram automaticamente para `com.viviatech.bar` e pode desinstalar o Panel Colorizer (`plasma6-applets-panel-colorizer`). Os seus próprios painéis KDE ficam intactos salvo se usar `atom bar convert` (ou reverter com `--undo`).',
    },
    {
      q: 'O Atom Manager diz que o meu canal está vazio',
      a: 'O Atom 2.0 lança atualmente apenas no canal Alpha enquanto evolui diariamente. Mude para Alpha para receber atualizações.',
    },
    {
      q: 'O ambiente de trabalho não regressou após atualizar',
      a: 'O atualizador deteta falhas no arranque e reverte automaticamente para o branch de cópia guardado antes.',
    },
    {
      q: 'Ecrãs sobrepostos ou com escala errada',
      a: 'Execute o corretor de ecrãs para detetar os monitores por EDID e reparar a disposição.',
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
    text: 'Experimente a alpha 2.0 no KDE Plasma 6.8 num minuto ou fale com a equipa da ViVia.',
  },
};

export default projectPt;

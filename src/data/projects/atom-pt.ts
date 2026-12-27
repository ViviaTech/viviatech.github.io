/** European Portuguese overrides for Atom Desktop 2.0.0-alpha.4; merged onto atom.ts by lib/projects.ts. */
import type { DeepPartial } from '../../i18n/index';
import type { Project } from '../../lib/projects';

const projectPt: DeepPartial<Project> = {
  kind: 'Shell de ambiente de trabalho sobre o KDE Plasma',
  shortKind: 'Shell para o KDE Plasma',
  tagline: 'Camadas Customize em direto, quatro estilos de barra, ecrã de bloqueio, vidro ótico em 5 zonas e temas guiados pelo papel de parede para KDE Plasma.',
  question: 'Um ambiente moldado pelo seu papel de parede.',
  highlight: 'papel de parede.',
  summary:
    'Um estúdio Customize em camadas, quatro estilos de barra em qualquer margem, ecrã de bloqueio com profundidade, vidro ótico em 5 zonas com misturas, Centro de Controlo redesenhado e add-ons no KDE Plasma — tudo guiado pelo papel de parede de cada ecrã.',
  description:
    'O Atom Desktop é uma shell de ambiente de trabalho sobre o KDE Plasma: estúdio Customize em camadas com anulação passo a passo, quatro estilos de barra em qualquer margem (Islands, Bubbles, Full, Drawer), relógios Monument/Still/Orbit com profundidade, Liquid Glass em 5 zonas com misturas, widgets do ambiente e do KDE, Centro de Controlo redesenhado, Alt+Tab e OSD em direto, Game Keeper, add-ons unificados e versões assinadas. Gratuito e de código aberto.',
  card: 'Uma shell de ambiente de trabalho sobre o KDE Plasma: camadas Customize em direto, quatro estilos de barra em qualquer margem, ecrã de bloqueio com profundidade, vidro ótico em 5 zonas, Centro de Controlo redesenhado e add-ons — tudo guiado pelo papel de parede.',
  statement: [
    'Cada ecrã tem o seu papel de parede, widgets, barra e materiais.',
    'O Atom separa todo o ambiente em camadas no Customize, extrai uma paleta OKLab com contraste WCAG por ecrã e aplica vidro KWin 4× mais rápido e fiel em HDR nas barras, lançadores, painéis, janelas, ecrã de bloqueio e luzes.',
  ],
  statusLabel: 'Alpha',
  channel: 'Alpha (Beta e Estável vazios por agora)',
  compatibility: 'KDE Plasma 6.8 em Wayland',
  cover: {
    alt: 'Atom Desktop 2.0.0-alpha.4 com aurora boreal sobre uma cordilheira, com as ilhas Liquid Glass da barra própria do Atom na margem inferior e o relógio inteligente acima',
  },
  spotlights: [
    {
      title: 'Customize: o seu ambiente, desmontado em camadas',
      text: '`atom customize` levanta o ambiente de trabalho em camadas interativas em direto — Ponteiro, Painéis, Lançador, Janelas, Barra, Ambiente e Papel de parede — junto a Aspeto geral, Cores, Ícones, Tipos de letra, Sons, Movimento, Bloqueio e login, Ecrãs e Add-ons, com pesquisa ao escrever e Anular seletivo passo a passo (`Ctrl+Z`).',
      images: [
        {
          alt: 'Página Customize do Atom Desktop sobre a aurora boreal mostrando o ambiente desmontado em camadas 3D inclinadas ao centro, controlos de camada de Pointer a Wallpaper à esquerda e Whole look, Colours, Icons, Fonts, Sounds, Motion, Lighting, Lock and login, Apps, Screens e Add-ons à direita',
        },
      ],
    },
    {
      title: 'Estilos de barra, margens e edição em direto',
      text: 'Alterne entre Islands, Bubbles, Full e Drawer, coloque barras em qualquer margem (até uma segunda barra por ecrã), arraste widgets ou botões e configure cada widget — incluindo os do KDE — nativamente num só painel.',
      images: [
        {
          alt: 'Vista Taskbar do Customize mostrando pré-visualizações na aurora para os estilos Islands, Bubbles, Full e Drawer, cantos e espaçamento, seletor de margem, espessura, material Liquid glass, editor de ilhas em direto e a prateleira de widgets Atom, add-ons, botões e KDE em baixo',
        },
      ],
    },
    {
      title: 'Seis aspetos prontos e aspetos guardados',
      text: 'Percorra seis aspetos incluídos — Solid ground, Clear water, Frosted glass, Northern light, Soft silk e Bare desk — guarde os seus aspetos completos com cartões desenhados em direto ou aplique temas globais do KDE em segurança.',
      images: [
        {
          alt: 'Vista Whole look do Customize com as camadas 3D ao lado de seis aspetos prontos do Atom com pré-visualizações em direto e cartões de temas globais do KDE em baixo',
        },
      ],
    },
    {
      title: 'Materiais em 5 zonas, misturas e shaders',
      text: 'Escolha materiais independentes por ecrã para barra, lançador, painéis, janelas e teclado — sete incluídos com controlos de cor, fosco e legibilidade em direto, misturas guardadas (`atom material mix`) e shaders de add-ons.',
      images: [
        {
          alt: 'Painel Material do Customize mostrando sete cartões em direto (Solid, Satin, Aurora, Sanded glass, Blur, Liquid glass, Clear) com Liquid glass selecionado sobre amostras de cor, força de cor, desfoque, opção Keep text readable e Use it everywhere',
        },
      ],
    },
    {
      title: 'Barra Bubbles, relógio Monument e Profundidade',
      text: 'Faça flutuar bolhas arredondadas na margem do ecrã e coloque o relógio Monument de largura total atrás dos picos nevados com Depth Anything V2 local, com o Clawd empoleirado nos dígitos.',
      images: [
        {
          alt: 'Atom Desktop num cume nevado iluminado com a barra flutuante Bubbles em Liquid Glass em baixo, o Clawd a pescar no topo dos dígitos gigantes Monument e o pico nevado a passar à frente da hora com o efeito Profundidade',
        },
      ],
    },
    {
      title: 'Barras verticais, relógio Orbit e widgets',
      text: 'As barras adaptam-se na perfeição às margens esquerda e direita com relógio em duas linhas e medidores circulares; combine com o relógio Orbit em anel de luz, Meteorologia, Agenda, Anéis de sistema e widgets do KDE.',
      images: [
        {
          alt: 'Atom Desktop sobre dunas ao nascer do sol com barra vertical em Liquid Glass na margem esquerda, relógio em duas linhas, relógio luminoso Orbit em anel, widget de meteorologia horária e anéis de sistema CPU/RAM/GPU sobre o papel de parede',
        },
      ],
    },
    {
      title: 'Faces do ecrã de bloqueio do Atom',
      text: 'Monument, Still e Orbit correm dentro do ecrã de bloqueio oficial do Plasma com Profundidade atrás do cenário, faces de add-ons, proteção automática contra falhas e desbloqueio por comando com o teclado no ecrã.',
      images: [
        {
          alt: 'Face de ecrã de bloqueio Orbit do Atom Desktop sobre a Via Láctea e silhuetas rochosas, exibindo um arco circular luminoso dos minutos em torno da hora, data e meteorologia em branco nítido',
        },
      ],
    },
    {
      title: 'Widgets no ambiente e widgets do KDE',
      text: 'Arraste os relógios, meteorologia, agenda, música e anéis do Atom — ou qualquer widget do KDE como notas autocolantes ou calculadora — diretamente para o papel de parede com colocação inteligente, fundo suave opcional e Anular.',
      images: [
        {
          alt: 'Vista Desktop do Customize exibindo a pré-visualização no cume nevado com o relógio Monument atrás da montanha, controlos de widgets e ficheiros à direita e a prateleira de arrastar do Atom e do KDE em baixo',
        },
      ],
    },
    {
      title: 'Centro de Controlo redesenhado',
      text: 'Barras verticais altas de Brilho e Volume ao lado de ligação Wi-Fi com palavra-passe e emparelhamento Bluetooth no próprio painel, A reproduzir, Não Incomodar temporizado, HDR, VPN, modo de avião, Área de Transferência e botões redondos reordenáveis.',
      images: [
        {
          alt: 'Centro de Controlo redesenhado do Atom Desktop em Liquid Glass sobre dunas ao nascer do sol com A reproduzir, Wi-Fi e Bluetooth, barras verticais altas de Brilho e Volume, botões redondos de Não Incomodar, Luz noturna, VPN e Assistente de Voz e atalhos no topo',
        },
      ],
    },
    {
      title: 'Ilhas adaptativas e indicadores IA',
      text: 'Ilhas na margem do ecrã ativo em Liquid Glass escuro ou claro de alto contraste, com o Clawd no topo, ondas gravitacionais do Gemini, medidores de Rede e Armazenamento e modo clássico de janelas abertas ou Gaveta de Apps móvel.',
      images: [
        {
          alt: 'Ilhas Liquid Glass da barra do Atom em modo escuro sobre a aurora boreal com o Clawd no topo, anel Claude, ondas do Gemini, anéis CPU/RAM/GPU e botão de tiling',
          label: 'Aurora · Liquid glass escuro',
        },
        {
          alt: 'As mesmas ilhas Liquid Glass em modo claro nítido sobre um campo de neve iluminado com anéis e ícones escuros de alto contraste sobre biséis refrativos',
          label: 'Neve · Liquid glass claro',
        },
      ],
    },
    {
      title: 'Notificações ricas, cópias e área de transferência',
      text: 'Cartões de progresso de cópia de ficheiros com Pausar e Parar, resposta direta na própria notificação, Não Incomodar real e histórico da Área de Transferência (`Meta+V`) com itens fixados, imagens e Anular.',
      images: [
        {
          alt: 'Cartões de notificação em Liquid Glass sobre a ilha de estado na aurora boreal mostrando uma cópia de ficheiros do Dolphin com barra de progresso, Pausar e Parar e uma mensagem Matrix com botões Reply e Mark as read',
        },
      ],
    },
    {
      title: 'Alt+Tab em cartões e OSD do Atom',
      text: 'Alternador `Alt+Tab` próprio do Atom com pré-visualizações em direto (cartões ou lista nas cores do papel de parede), acompanhado pelas placas flutuantes de Volume, Brilho e Touchpad no material dos painéis.',
      images: [
        {
          alt: 'Alternador de janelas Alt+Tab em direto do Atom Desktop centrado sobre o Dolphin na aurora boreal, exibindo cartões em direto do Kate, Dolphin e Konsole destacados pela cor verde da paleta',
        },
      ],
    },
    {
      title: 'Página inicial redesenhada do Atom Settings',
      text: 'Abre diretamente nos cartões de estado em direto de Wi-Fi, Bluetooth, Ecrã, Som, Customize, Notificações, Energia e Atualizações, com navegação completa por teclado e comando em todos os módulos do KDE.',
      images: [
        {
          alt: 'Página inicial redesenhada do Atom Settings em Liquid Glass com tons da aurora boreal, pesquisa rápida no topo e cartões de estado para Wi-Fi, Bluetooth, Display, Sound, Customize, Notifications, Power e Updates',
        },
      ],
    },
    {
      title: 'Atalhos do Atom, Meteorologia e Calendário',
      text: 'Todos os atalhos do ambiente, painéis e add-ons numa só página com deteção de conflitos e teste imediato, junto à página Meteorologia e Calendário sem comandos para Google, Outlook, iCloud, Proton e Nextcloud.',
      images: [
        {
          alt: 'Página Atom’s keys do Atom Settings em vidro da aurora com a barra lateral do Atom (Customize, Manager, Features, Keys, Battery saver, Game Keeper, Weather & calendar, Claude, Gemini, Voice, Update Check) ao lado dos atalhos configuráveis',
        },
      ],
    },
    {
      title: 'Lançador orbital',
      text: 'Aplicações fixadas, jogos e recentes em anéis orbitais contínuos à volta de um núcleo de vidro, com lista de apps vizinhas, pesquisa instantânea dos painéis e páginas do Customize e ponteiro no manípulo esquerdo do comando.',
      images: [
        {
          alt: 'Lançador orbital do Atom Desktop sobre a aurora boreal com anéis concêntricos de aplicações fixadas à volta de um núcleo de vidro verde e controlos de pesquisa e Customize no topo direito',
        },
      ],
    },
    {
      title: 'Lançador Simplified e jogos',
      text: 'Mude em direto para linhas de mosaicos com marca de água em destaque, capas verticais da Steam, filtros de loja com contagens e navegação completa por teclado e comando.',
      images: [
        {
          alt: 'Lançador Simplified do Atom Desktop com uma linha de aplicações fixadas acima das capas verticais dos jogos da Steam e lançadores sobre fundo fosco',
        },
      ],
    },
    {
      title: 'Painéis Liquid Glass adaptativos',
      text: 'Papéis de parede luminosos mudam toda a shell para modo claro nítido; um único painel morphing cresce de qualquer ilha com Agenda, Meteorologia, feriados regionais e refração ótica em direto.',
      images: [
        {
          alt: 'Atom Desktop em modo claro sobre um campo de neve ao nascer do sol com o painel Calendário e Agenda em Liquid Glass em direto e tipografia escura nítida no relógio',
        },
      ],
    },
    {
      title: 'Liquid Glass em direto e materiais de janelas',
      text: 'O efeito KWin `atom_glass` do Atom aplica vidro fosco 4× mais rápido, realces fiéis em HDR e transições suaves de papel de parede por baixo de terminais translúcidos, Dolphin e molduras em gradiente.',
      images: [
        {
          alt: 'Janelas lado a lado do Konsole e Dolphin com vidro líquido em direto e molduras arredondadas em gradiente verde e rosa sobre a aurora boreal',
        },
      ],
    },
    {
      title: 'Menu em jogo e afinação num clique Game Keeper',
      text: 'Mantenha Guide ou prima `Meta+Esc` sobre qualquer jogo para ver telemetria GPU/VRAM, modo ponteiro e forçar saída; ative afinação Steam/Proton por jogo, correção automática de shader cache e reversão de Proton sem comandos.',
      images: [
        {
          alt: 'Menu de sobreposição do Game Keeper centrado sobre um jogo escurecido com capa do jogo, temperatura da GPU, VRAM e oito mosaicos prontos para comando de Retomar até Forçar saída',
        },
      ],
    },
    {
      title: 'Teclado redimensionável no ecrã, bloqueio e login',
      text: 'Arraste um canto ou use `-/+` para redimensionar o teclado XKB completo de portátil com material e estilo próprios — funciona em Wayland, XWayland/Steam, no ecrã de bloqueio e no ecrã de login do Plasma com comando.',
      images: [
        {
          alt: 'Teclado QWERTY completo de portátil do Atom Desktop sobre um cume nevado com Esc, F1 a F12, Home/End/PgUp/PgDn, setas, modificadores fixáveis e legendas do comando',
        },
      ],
    },
    {
      title: 'Add-ons unificados: Claude, Gemini e Voz',
      text: 'Instale faces de relógio, materiais, estilos de barra, widgets, botões, painéis e módulos a partir de uma pasta, `.zip` ou URL GitHub (`atom addon add`), com revisão prévia, verificação de integridade e desativação automática em caso de falha.',
      images: [
        {
          alt: 'Página Add-ons do Customize sobre a aurora boreal com zona de arrastar pastas ou ficheiros zip, botão Make one e seletores para Claude + Clawd, Gemini, Voice Agent e Update Check',
        },
      ],
    },
    {
      title: 'Finder flutuante em vidro',
      text: 'Substitui o KRunner por uma placa de pesquisa fosca diretamente sobre as janelas abertas para aplicações, secções do Customize, painéis, área de transferência, ficheiros e cálculos.',
      images: [
        {
          alt: 'Placa de pesquisa fosca Finder do Atom flutuando sobre janelas abertas do Konsole e Dolphin com resultados instantâneos de aplicações e definições',
        },
      ],
    },
    {
      title: 'Versões assinadas e reversão de 30 dias',
      text: 'O Atom Manager verifica assinaturas OpenSSH antes de instalar, segue o canal Alpha diário (com Beta e Estável marcados como vazios) e restaura tanto o código como as definições e disposição do ambiente ao reverter.',
      images: [
        {
          alt: 'Vista Updates do Atom Manager sobre fundo quente de dunas mostrando o Atom Desktop 2.0.0-alpha.4, canal Alpha ativo e novidades da 2.0.0-alpha.4 para Customize, definições KDE e Gaveta de Apps',
        },
      ],
    },
  ],
  features: [
    {
      title: 'Tema a partir do papel de parede',
      text: 'Paletas OKLab com contraste WCAG por ecrã e cinco estilos no KDE, molduras, terminais, VS Code, Zen, ecrã de bloqueio, login e luzes.',
    },
    {
      title: 'Camadas Customize em direto e anulação passo a passo',
      text: 'Todo o ambiente desmontado em direto, com pesquisa imediata e anulação seletiva de qualquer alteração.',
    },
    {
      title: 'Quatro estilos de barra em qualquer margem',
      text: 'Islands, Bubbles, Full e Drawer no topo, fundo, esquerda ou direita, além de segundas barras e definições nativas de widgets KDE.',
    },
    {
      title: 'Materiais em 5 zonas, misturas e vidro HDR',
      text: 'Materiais independentes por ecrã para barra, lançador, painéis, janelas e teclado, misturas guardadas e Liquid Glass 4× mais rápido em HDR.',
    },
    {
      title: 'Ecrã de bloqueio, widgets no ambiente e Profundidade',
      text: 'Faces Monument, Still e Orbit, widgets do Atom e do KDE arrastáveis e oclusão de primeiro plano por Profundidade.',
    },
    {
      title: 'Centro de Controlo redesenhado e notificações ricas',
      text: 'Barras verticais de Volume e Brilho, Wi-Fi e Bluetooth no painel, cópias com progresso, resposta direta e Área de Transferência.',
    },
    {
      title: 'Atom Settings, Alt+Tab em direto e OSD',
      text: 'Página inicial de cartões, Atalhos do Atom, calendários iCal sem CLI, cartões Alt+Tab em direto e OSD flutuante.',
    },
    {
      title: 'Game Keeper, teclado redimensionável e add-ons',
      text: 'Menu em jogo, afinação Steam num toque, teclado no ambiente/bloqueio/login e ecossistema `atom addon`.',
    },
    {
      title: 'Tipos de letra, sons, ponteiro, movimento e vídeos de fundo',
      text: 'Tudo o que o KDE espalhava por janelas separadas vive agora no Customize: tipos de letra por arrastar, sons por evento com pré-audição, galeria de ponteiros, botões e sombras de janelas, velocidade de animações, papéis de parede em vídeo (`ffmpeg`), rotação automática e aspetos Dia/Noite com luz noturna.',
    },
    {
      title: 'Gaveta de Apps móvel ou barra clássica',
      text: 'Coloque a Gaveta de Apps em qualquer margem livre (`atom drawer edge=left`, em vertical com pré-visualizações e música nas laterais), ou junte as janelas abertas na barra a seguir às fixadas — ou em ambos os sítios.',
    },
    {
      title: 'Anular seletivo, Refazer e CLI unificada',
      text: 'Cada alteração visual tem um aviso Anular de 10 segundos, `Ctrl+Z` / `Ctrl+Shift+Z` e um histórico de Alterações para reverter qualquer passo isolado. Fixe cores próprias entre papéis de parede ou leia e mude qualquer opção com `atom get` e `atom set`.',
    },
    {
      title: 'Leitor de ecrã, escala de texto e formato regional',
      text: 'O tamanho de texto do sistema amplia a barra, painéis, lançador e Atom Settings até 1,5× automaticamente; todos os controlos se anunciam a leitores de ecrã (`Atom.Reader`); datas, 12/24 h, início da semana e °C/°F seguem a sua região.',
    },
    {
      title: 'Instalação numa linha em direto, Primeiros Passos e desinstalação limpa',
      text: 'O instalador transforma a sessão atual no Atom de imediato, pede uma vez a cidade e feriados, recebe-o com um cartão Primeiros Passos (`atom welcome`), imprime comandos exatos no Fedora e openSUSE e repõe o KDE original com `atom uninstall`.',
    },
    {
      title: 'Quick Settings, medidores Rede/Disco e botões de barra',
      text: 'Adicione medidores de Rede e Armazenamento, painel compacto Quick Settings ou Botões de barra (Área de Transferência, Customize, Definições, Vista Geral, Room, Foco TV, Game Keeper, Voz) com pastas automáticas em ecrãs estreitos e rastreio EDID.',
    },
    {
      title: 'Assistente de Voz local e filamento Horizon',
      text: 'Reconhecimento Parakeet TDT 0.6B v3 na CPU (25 idiomas), cancelamento de eco WebRTC no PipeWire, palavra de ativação própria, verificação de voz 3D-Speaker, continuações naturais, lista segura de escrita por app, vozes Kokoro/Supertonic, delegação no T3 Code e luz Horizon em ecrã inteiro.',
    },
    {
      title: 'Arranque, login, teclado e iluminação Room genérica',
      text: 'Leve a paleta de cada ecrã ao Limine, Plymouth, Plasma Login Manager (com teclado por comando no ecrã de login via `bin/boot.py login-keyboard`), teclados ASUS ou Razer compatíveis (com configuração Razer num clique) e luzes inteligentes da divisão (`room.json`).',
    },
  ],
  releases: [
    {
      version: '2.0.0-alpha.4',
      date: '2026-12-27',
      channel: 'alpha',
      highlights: [
        'Customize (`atom customize`) substitui a página Tema e o Editor da Barra: o ambiente desmonta-se em camadas 3D em direto com definições nativas para widgets do Atom e do KDE, Tipos de letra, Sons, Ponteiro, Janelas, Movimento, vídeos e rotação de papéis de parede, aspetos Dia/Noite, pesquisa imediata e Anular seletivo passo a passo (`Ctrl+Z`).',
        'Widgets no ambiente (`atom desk`) e faces de relógio: coloque vários relógios (Quiet, Monument, Still, Orbit), Meteorologia, Agenda, Música, Anéis de sistema e widgets do KDE sobre o papel de parede com posicionamento inteligente, fundo suave e Profundidade atrás do cenário; barras verticais à esquerda/direita, Gaveta de Apps móvel ou barra clássica com janelas abertas.',
        'Centro de Controlo redesenhado (barras altas de Volume e Brilho, ligação Wi-Fi com palavra-passe e emparelhamento Bluetooth no painel, Não Incomodar temporizado, HDR, VPN, modo de avião e botões reordenáveis), notificações ricas (progresso de cópia com Pausar/Parar e resposta direta), Área de Transferência com fixação e imagens, `Alt+Tab` próprio em cartões e OSD flutuante.',
        'Ecossistema unificado de add-ons (`atom addon add` por pasta, `.zip` ou URL GitHub; `atom addon new`), seis aspetos prontos, ícones com cor do papel de parede, página inicial do Atom Settings redesenhada, Atalhos do Atom, calendários iCal sem CLI, afinação Game Keeper num toque, desbloqueio/login por comando, escala de texto do sistema, leitor de ecrã e formatos regionais.',
      ],
    },
    {
      version: '2.0.0-alpha.3',
      date: '2026-12-22',
      channel: 'alpha',
      highlights: [
        'Ecrã de bloqueio próprio do Atom (`atom lockscreen monument|still|orbit`) integrado no greeter do Plasma com Profundidade atrás do cenário, verificação automática de segurança e faces personalizadas.',
        'Materiais independentes em 5 zonas por ecrã (`taskbar`, `launcher`, `panels`, `windows`, `keyboard`) com controlos de cor, fosco e legibilidade em direto, Misturas guardadas (`atom material mix`), Liquid Glass fosco 4× mais rápido, fidelidade HDR, Clear verdadeiro e Sanded Glass em direto.',
        'Três novos estilos de barra além de Islands (`Bubbles`, `Full`, `Drawer`), Botões de barra, Quick Settings, medidores de Rede e Armazenamento, esquemas de barra prontos e teclado no ecrã redimensionável com suporte XWayland/Steam.',
        'Versões assinadas com OpenSSH, reversão de 30 dias que restaura definições e disposição do ambiente, recompilação automática do vidro KWin após atualizações do sistema, instalação numa linha em direto, suporte multi-distro e `atom uninstall` limpo.',
      ],
    },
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
        'A barra própria do Atom (`com.viviatech.bar`) substitui o painel do KDE + Panel Colorizer (já pode desinstalar `plasma6-applets-panel-colorizer`), com estilos de barra em plugin e `atom bar convert --undo`.',
        'Liquid Glass em direto no KWin (`pkg/atom-glass`), materiais sob janelas, transições suaves de papel de parede, integração Game Keeper e canal apenas Alpha enquanto a 2.0 amadurece.',
      ],
    },
  ],
  install: [
    {
      label: 'Instalação numa linha',
      intro:
        'Verifica a assinatura OpenSSH da versão antes de executar, valida o KDE Plasma 6.8 em Wayland, instala pacotes em falta num só pedido, compila os módulos nativos (`atom-native`, `atom-glass`, `atom-settings`, `atom-pad-im`) e transforma logo a sua sessão atual no Atom.',
      steps: [
        { title: 'Executar o instalador' },
        {
          title: 'Confirmar meteorologia e feriados',
          text: 'Prima Enter para aceitar a cidade e o país do seu fuso horário (editável em Atom Settings › Weather & calendar). O ambiente muda logo para o Atom com o cartão Primeiros Passos.',
        },
        {
          title: 'Terminar e voltar a iniciar sessão',
          text: 'Ativa o efeito KWin `atom_glass` em direto, molduras de janelas e temas opcionais de arranque/login. Execute `atom customize` a qualquer momento ou `atom uninstall` para repor o KDE original.',
        },
      ],
    },
    {
      label: 'Inspecionar primeiro',
      intro: 'Clone, pré-visualize cada alteração com dry run e depois instale. Seguro para repetir e retoma onde parou; comandos root são apresentados para si.',
      steps: [
        { title: 'Clonar o repositório' },
        { title: 'Pré-visualizar e instalar' },
        { title: 'Aplicar à sessão atual e verificar' },
        {
          title: 'Clones de programador e CLI Customize',
          text: 'Qualquer branch além de `atom-release` nunca é alterado automaticamente. Use `atom customize` para abrir o estúdio em camadas, `atom addon` para gerir add-ons ou `atom uninstall --dry-run` para pré-visualizar a remoção completa.',
        },
      ],
    },
  ],
  requirements: [
    { label: 'Ambiente de trabalho', items: ['KDE Plasma 6.8', 'Sessão Wayland'] },
    {
      label: 'Pacotes necessários',
      items: ['Python 3 (Pillow, numpy, dbus-python, PyGObject)', 'ImageMagick, git e OpenSSH (verifica assinaturas das versões)'],
    },
    {
      label: 'Compilação nativa (sem root)',
      items: [
        'CMake, Ninja, extra-cmake-modules e compilador C++20/23',
        'qt6-declarative, vulkan-headers, libdbusmenu-lxqt, libpipewire e libplasma',
        'Cabeçalhos KWin 6 e KF6 kcmutils (para `atom-glass` e `atom-settings`)',
      ],
    },
    {
      label: 'Opcional',
      items: [
        'Krohnkite (auto-tiling), Darkly e Klassy (janelas translúcidas e molduras arredondadas em gradiente)',
        'ffmpeg (papéis de parede em vídeo silencioso)',
        'Steam e `/dev/uinput` (afinação Game Keeper, menu em jogo e teclado por comando no ambiente/bloqueio/login)',
        'Limine, Plymouth e Plasma Login Manager (temas de arranque e login)',
        'python-icalendar e python-recurring-ical-events (calendários Google/Outlook/iCloud/Proton/Nextcloud)',
        'Claude Code, Gemini CLI ou T3 Code (add-ons de utilização IA e Assistente de Voz local)',
      ],
    },
  ],
  tested: [
    'Usado diariamente em CachyOS (Arch) com KDE Plasma 6.8 em Wayland num portátil, monitores externos e uma TV de sala.',
    'Validado por mais de 1.260 testes automatizados (mais de 1.195 testes unitários Python e QML mais 67 suites KWin aninhadas isoladas) e mais de 20 disposições multi-monitor simuladas.',
  ],
  limitations: [
    'Apenas Alpha por agora: o Atom Desktop muda diariamente enquanto a 2.0 amadurece, pelo que Beta e Estável ficam vazios até estabilizar.',
    'Apenas Wayland (sem suporte para X11), feito para KDE Plasma 6.8.',
    'Na família Arch (Arch, CachyOS, EndeavourOS, Manjaro) instala pacotes automaticamente; no Fedora e openSUSE Tumbleweed mostra os comandos exatos (sem Klassy/Darkly/better-blur); Debian e Ubuntu aguardam Plasma 6.8.',
    'Iluminação do teclado requer um portátil ASUS (`asusd`) ou teclado Razer compatível.',
  ],
  troubleshooting: [
    {
      q: 'Algo não parece certo após instalar ou atualizar',
      a: 'Execute `atom doctor` (ao lado) ou abra Health no Atom Manager para verificar o efeito `atom_glass`, as barras, assinaturas e dependências.',
    },
    {
      q: 'Desfazer uma personalização ou um add-on com falha',
      a: 'Prima `Ctrl+Z` (ou execute `atom undo`) para reverter qualquer alteração visual ou de widget, ou abra Customize › Changes para anular apenas um passo. Se um add-on de terceiros falhar, o Atom desativa-o sozinho — ou desligue todos pelo terminal.',
    },
    {
      q: 'Voltar ao KDE Plasma original',
      a: 'O Atom regista cada alteração externa que faz. Execute `atom uninstall --dry-run` para rever cada passo e depois `atom uninstall` para repor painéis, atalhos, tema e efeitos do KDE (os seus papéis de parede nunca são tocados; use `--purge` para apagar as definições guardadas do Atom).',
    },
    {
      q: 'O ambiente não regressou após atualizar, ou quero voltar à versão anterior',
      a: 'Arranques com falha revertem automaticamente; durante 30 dias pode também clicar em «Go back…» no Atom Manager ou executar `atom update rollback` para restaurar o código, definições e disposição anteriores.',
    },
    {
      q: 'O Atom Manager diz que o meu canal está vazio',
      a: 'O Atom 2.0 lança atualmente apenas no canal Alpha enquanto evolui diariamente. Mude para Alpha para receber atualizações assinadas.',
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
    { label: 'Guia de add-ons' },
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
    text: 'Experimente a 2.0.0-alpha.4 no KDE Plasma 6.8 num minuto ou fale com a equipa da ViVia.',
  },
};

export default projectPt;

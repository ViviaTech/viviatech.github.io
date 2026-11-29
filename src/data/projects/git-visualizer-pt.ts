/** European Portuguese overrides for Git Visualizer; merged onto git-visualizer.ts by lib/projects.ts. */
import type { DeepPartial } from '../../i18n/index';
import type { Project } from '../../lib/projects';
import type { GitStageView } from './git-visualizer';

export const STAGE_VIEWS_PT: DeepPartial<GitStageView[]> = [
  {
    label: 'Mapa',
    altDark: 'Vista de mapa do Git Visualizer em modo escuro com faixas de commits coloridas, linha temporal de datas, barra lateral de branches e minimapa',
    altLight: 'Vista de mapa do Git Visualizer em modo claro com faixas de commits coloridas, linha temporal de datas, barra lateral de branches e minimapa',
  },
  {
    label: 'Lista',
    altDark: 'Vista de lista do Git Visualizer em modo escuro mostrando um commit por linha com etiquetas de branch, iniciais do autor, mensagens de commit, barras de alterações e datas',
    altLight: 'Vista de lista do Git Visualizer em modo claro mostrando um commit por linha com etiquetas de branch, iniciais do autor, mensagens de commit, barras de alterações e datas',
  },
  {
    label: 'Detalhes',
    altDark: 'Inspetor de commits do Git Visualizer aberto à direita em modo escuro com mensagem completa, autor, etiquetas de branch e HEAD, hash copiável, link para o pai e ficheiros alterados',
    altLight: 'Inspetor de commits do Git Visualizer aberto à direita em modo claro com mensagem completa, autor, etiquetas de branch e HEAD, hash copiável, link para o pai e ficheiros alterados',
  },
  {
    label: 'Comparar',
    altDark: 'Git Visualizer a comparar dois commits em modo escuro com o painel Compare a listar os commits de origem e destino, intervalo temporal e 28 ficheiros alterados com barras de adições e remoções',
    altLight: 'Git Visualizer a comparar dois commits em modo claro com o painel Compare a listar os commits de origem e destino, intervalo temporal e 28 ficheiros alterados com barras de adições e remoções',
  },
];

const projectPt: DeepPartial<Project> = {
  kind: 'Extensão para Visual Studio Code',
  shortKind: 'Extensão para VS Code',
  tagline: 'Menos navegação na linha de comandos. Mais compreensão visual.',
  question: 'Leia o histórico Git como uma linha temporal.',
  highlight: 'linha temporal.',
  summary: 'Mapa navegável e lista de commits no VS Code — diffs, comparações e ações Git num só sítio.',
  description:
    'O Git Visualizer (Git Graph Map) é uma extensão para Visual Studio Code da ViVia Technologies: explore o histórico do repositório num mapa navegável ou numa lista de commits, inspecione diffs nativos, compare commits e gira branches dentro do editor.',
  card: 'Uma extensão para Visual Studio Code que transforma o histórico do repositório num mapa navegável e numa lista de commits dentro do editor.',
  statement: [
    'Dispense o ciclo de git log, git show e git blame.',
    'Explore cada branch, diff nativo, comparação de commits e PR do GitHub num único mapa dentro do VS Code.',
  ],
  statusLabel: 'Beta',
  channel: 'Código no GitHub (.vsix · Marketplace em breve)',
  compatibility: 'VS Code 1.93+',
  cover: {
    alt: 'Vista de mapa do Git Visualizer em modo escuro com faixas de commits ramificadas, linha temporal de datas, barra lateral de branches e minimapa',
  },
  spotlights: [
    {
      title: 'Barra lateral e foco',
      text: 'Agrupa branches locais, remotos, fundidos e com tag. Clique num para isolar o percurso ou ocultar grupos.',
      images: [
        {
          alt: 'Git Visualizer focado num único branch (chore/dark-mode) destacado a dourado sobre o grafo esbatido com a barra lateral de branches aberta',
        },
      ],
    },
    {
      title: 'Pesquisa instantânea',
      text: 'Prima / ou Ctrl+F para saltar direto para qualquer branch, mensagem, autor ou hash.',
      images: [
        {
          alt: 'Menu de pesquisa do Git Visualizer a listar branches e commits correspondentes com hashes, autores e datas relativas',
        },
      ],
    },
    {
      title: 'Temas escuro e claro do VS Code',
      text: 'Acompanha em tempo real o tema do VS Code com paletas de alto contraste em ambos os modos.',
      images: [
        { alt: 'Vista de mapa do Git Visualizer no tema escuro do VS Code com linhas de branch luminosas', label: 'Tema escuro' },
        { alt: 'A mesma vista de mapa do Git Visualizer no tema claro do VS Code com cores reequilibradas', label: 'Tema claro' },
      ],
    },
    {
      title: 'Filtrar por autor',
      text: 'Prima A para ordenar contribuidores, isolar um autor ou ativar “Only my commits”.',
      images: [
        {
          alt: 'Painel de filtro por autor do Git Visualizer mostrando contribuidores ordenados por número de commits com barras proporcionais e campo de pesquisa',
        },
      ],
    },
    {
      title: 'Ações Git com o botão direito',
      text: 'Faça checkout, crie branches ou tags, faça merge para HEAD e elimine branches com avisos de segurança.',
      images: [
        {
          alt: 'Menu de contexto do botão direito num branch no Git Visualizer com opções Focus, Copy name, Hide, Check out, Merge, Create branch e Delete branch',
        },
      ],
    },
    {
      title: 'Guia integrado e atalhos',
      text: 'Prima ? para ver a legenda e atalhos — esticar tempo ([ / ]), vistas (V), barra lateral (B) ou HEAD (H).',
      images: [
        {
          alt: 'Janela de ajuda do Git Visualizer a explicar como ler o mapa e a listar atalhos de teclado para navegação, zoom, pesquisa e comparação',
        },
      ],
    },
  ],
  features: [
    {
      title: 'Vista de mapa 2D interativa',
      text: 'Mapa HTML5 com panorâmica, zoom, commits recentes à esquerda e minimapa ao vivo.',
    },
    {
      title: 'Lista virtualizada de commits',
      text: 'Alterne para uma lista compacta (V) com etiquetas de branch, avatares e barras +/−.',
    },
    {
      title: 'Inspetor de commits e diffs nativos',
      text: 'Veja detalhes, hashes copiáveis e ficheiros alterados no diff lado a lado do VS Code.',
    },
    {
      title: 'Comparar quaisquer dois commits',
      text: 'Ctrl+clique num segundo commit (ou Compare with HEAD) para ver todos os ficheiros alterados.',
    },
    {
      title: 'Barra lateral e foco',
      text: 'Agrupe branches locais, remotos, fundidos e com tag; clique para focar ou ocultar.',
    },
    {
      title: 'Pesquisa instantânea',
      text: 'Encontre branches, mensagens, autores e hashes na barra de ferramentas (/ ou Ctrl+F).',
    },
    {
      title: 'Temas escuro e claro do VS Code',
      text: 'Segue automaticamente o tema do VS Code com contraste verificado em claro e escuro.',
    },
    {
      title: 'Filtro por autor',
      text: 'Isole um contribuidor ou ative “Only my commits” a partir da configuração Git.',
    },
    {
      title: 'Ações Git com o botão direito',
      text: 'Checkout, criação de branches/tags, merge e eliminação com confirmações.',
    },
    {
      title: 'Zoom semântico e eixo temporal',
      text: 'Afaste para ver linhas de branch ou aproxime para mensagens; rode sobre o cabeçalho de datas para ajustar o tempo.',
    },
    {
      title: 'Faixas compactas e atalhos',
      text: 'Reutiliza faixas após merges. Ligações longas encurtam-se em atalhos clicáveis.',
    },
    {
      title: 'PRs e avatares do GitHub',
      text: 'Mostra emblemas de PRs abertos nos branches correspondentes e carrega avatares (com iniciais como alternativa).',
    },
    {
      title: 'Alterações por confirmar',
      text: 'Um ponto tracejado junto a HEAD assinala edições locais e abre o Source Control ao clicar.',
    },
    {
      title: 'Atualização automática e multi-repo',
      text: 'Atualiza ao vivo após commits, checkouts e pulls; escolhe o repositório em workspaces multi-repo.',
    },
    {
      title: 'Canvas rápido e configurável',
      text: 'Preact + HTML5 Canvas sobre o Git local. Configure limite de commits (100–50 000), remotos, barra de estado e PRs.',
    },
  ],
  releases: [
    {
      version: '0.4.0',
      date: '2026-11-27',
      highlights: [
        'Primeira versão pública no GitHub (nome no manifesto: Git Graph Map, VS Code 1.93+).',
        'Mapa 2D interativo com zoom semântico, eixo temporal independente, minimapa, reutilização de faixas e atalhos.',
        'Lista virtualizada, diffs nativos do VS Code, comparação entre commits, pesquisa, filtro por autor, PRs do GitHub e ações de contexto.',
      ],
    },
  ],
  install: [
    {
      label: 'Compilar e instalar .vsix',
      intro: 'Compile o `.vsix` a partir do GitHub e instale no VS Code enquanto a publicação no Marketplace é concluída.',
      steps: [
        { title: 'Clonar e instalar dependências' },
        { title: 'Compilar e empacotar o .vsix' },
        {
          title: 'Instalar no VS Code',
          text: 'Execute abaixo, ou abra Extensões → `…` → Install from VSIX… e escolha `git-graph-map-0.4.0.vsix`.',
        },
        {
          title: 'Abrir num repositório Git',
          text: 'Clique em `Graph` na barra de estado, no ícone do Source Control ou em `Git Graph: Open` (`Ctrl+Shift+P`).',
        },
      ],
    },
    {
      label: 'Experimentar no navegador',
      intro: 'Corra o servidor de pré-visualização sobre qualquer repositório local ou um exemplo gerado com 45 branches.',
      steps: [
        { title: 'Clonar e instalar dependências' },
        { title: 'Gerar o repositório de exemplo (opcional)' },
        {
          title: 'Iniciar o servidor de pré-visualização',
          text: 'Abra `http://localhost:5178` ou indique um caminho com `node dev/serve.mjs /caminho/para/repo`.',
        },
      ],
    },
  ],
  requirements: [
    {
      label: 'Editor',
      items: ['VS Code 1.93+', 'Extensão Git integrada ativa (`git.enabled`: `true`)'],
    },
    {
      label: 'Sistema',
      items: ['Git CLI acessível ao VS Code'],
    },
    {
      label: 'Compilar do código-fonte',
      items: ['Node.js 20+ e npm'],
    },
    {
      label: 'Opcional',
      items: ['Remoto GitHub para emblemas de PR e avatares (repositórios privados usam a autenticação GitHub do VS Code)'],
    },
  ],
  tested: [
    '27 testes unitários Vitest cobrindo leitura do Git, mapa 2D, vista de lista e associação de PRs do GitHub.',
    'Verificado num repositório de 1105 commits e 45 branches nos temas escuro e claro do VS Code.',
  ],
  limitations: [
    'Ainda não está no VS Code Marketplace nem no Open VSX — compile o `.vsix` do GitHub.',
    'Emblemas de PR e avatares suportam apenas remotos GitHub; outros servidores mostram todo o histórico com iniciais.',
    'Limite predefinido de 3000 commits — aumente `gitGraphMap.maxCommits` (até `50000`) nas Definições.',
    'O manifesto define `license: UNLICENSED` enquanto o licenciamento e metadados do Marketplace são finalizados.',
  ],
  troubleshooting: [
    {
      q: '“Git Graph needs the built-in Git extension”',
      a: 'Defina `git.enabled` como `true` nas Definições do VS Code, recarregue a janela e execute `Git Graph: Open`.',
    },
    {
      q: '“No git repository is open”',
      a: 'Abra uma pasta com `.git` (ou execute `git init`). Workspaces multi-repo abrem o repositório ativo ou pedem para escolher.',
    },
    {
      q: 'Faltam commits mais antigos',
      a: 'Por predefinição carrega os 3000 commits mais recentes. Aumente `gitGraphMap.maxCommits` (até `50000`) nas Definições e clique em Refresh.',
    },
    {
      q: 'Pull requests não aparecem num repo privado do GitHub',
      a: 'Clique no ícone de PR na barra → Sign in with GitHub e confirme que `gitGraphMap.showPullRequests` está ativo.',
    },
    {
      q: 'Botão da barra de estado não está visível',
      a: 'Requer um repo Git aberto e `gitGraphMap.showStatusBar`: `true`. Também pode abrir pelo Source Control ou `Git Graph: Open`.',
    },
  ],
  links: [
    { label: 'Código-fonte no GitHub' },
    { label: 'Manifesto da extensão (package.json)' },
    { label: 'Atalhos de teclado e ajuda' },
    { label: 'Issues abertos' },
  ],
  feedback: [
    { label: 'Reportar um erro', text: 'Falha visual, ação avariada ou incompatibilidade.' },
    { label: 'Sugerir uma funcionalidade', text: 'Uma ideia para o mapa, lista ou fluxo Git.' },
    { label: 'Colocar uma questão', text: 'Compilação, definições ou utilização.' },
    { label: 'Ver issues abertos', text: 'Veja o que já é conhecido e o que está em curso.' },
  ],
  cta: {
    title: 'Veja o seu repositório com clareza.',
    text: 'Compile a partir do GitHub ou fale com a equipa da ViVia.',
  },
};

export default projectPt;

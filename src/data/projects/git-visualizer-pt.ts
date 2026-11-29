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
  question: 'E se compreender o histórico Git fosse tão simples como olhar para uma linha temporal?',
  highlight: 'uma linha temporal?',
  summary:
    'Veja o repositório como um mapa navegável ou uma lista de commits dentro do Visual Studio Code — pesquise branches, compare commits, inspecione diffs e execute ações Git sem sair do editor.',
  description:
    'O Git Visualizer (Git Graph Map) é uma extensão para Visual Studio Code da ViVia Technologies: explore o histórico do repositório num mapa navegável ou numa lista de commits, inspecione diffs nativos, compare commits e gira branches dentro do editor.',
  card: 'Uma extensão para Visual Studio Code que transforma o histórico do repositório num mapa navegável e numa lista de commits dentro do editor.',
  statement: [
    'Compreender um repositório não devia exigir rondas de git log, git show e git blame.',
    'O Git Visualizer organiza os seus branches num mapa com panorâmica e zoom — ou numa lista compacta de commits — dentro do Visual Studio Code, com diffs nativos lado a lado, comparação entre dois commits, filtros por autor, pull requests do GitHub e ações Git com o botão direito.',
  ],
  statusLabel: 'Beta',
  channel: 'Código-fonte no GitHub (compilação .vsix; publicação no Marketplace pendente)',
  compatibility: 'VS Code 1.93+',
  cover: {
    alt: 'Vista de mapa do Git Visualizer em modo escuro com faixas de commits ramificadas, linha temporal de datas, barra lateral de branches e minimapa',
  },
  spotlights: [
    {
      title: 'Barra lateral e foco de branches',
      text: 'Agrupa branches locais, remotos, fundidos e com tag à esquerda. Clique em qualquer branch para esbater o resto do grafo e segui-lo da bifurcação ao merge, ou oculte grupos inteiros.',
      images: [
        {
          alt: 'Git Visualizer focado num único branch (chore/dark-mode) destacado a dourado sobre o grafo esbatido com a barra lateral de branches aberta',
        },
      ],
    },
    {
      title: 'Pesquisa instantânea',
      text: 'Prima / ou Ctrl+F para pesquisar por nomes de branches, mensagens de commit, autores e hashes, e salte diretamente para o resultado.',
      images: [
        {
          alt: 'Menu de pesquisa do Git Visualizer a listar branches e commits correspondentes com hashes, autores e datas relativas',
        },
      ],
    },
    {
      title: 'Temas escuro e claro do VS Code',
      text: 'Acompanha em tempo real o tema ativo do VS Code e recalcula as cores dos branches para manter bom contraste nos modos escuro e claro.',
      images: [
        { alt: 'Vista de mapa do Git Visualizer no tema escuro do VS Code com linhas de branch luminosas', label: 'Tema escuro' },
        { alt: 'A mesma vista de mapa do Git Visualizer no tema claro do VS Code com cores reequilibradas', label: 'Tema claro' },
      ],
    },
    {
      title: 'Filtrar por autor',
      text: 'Prima A para ver todos os contribuidores ordenados por número de commits, isolar os commits de uma pessoa no grafo ou ativar “Only my commits” a partir da sua configuração Git.',
      images: [
        {
          alt: 'Painel de filtro por autor do Git Visualizer mostrando contribuidores ordenados por número de commits com barras proporcionais e campo de pesquisa',
        },
      ],
    },
    {
      title: 'Ações Git com o botão direito',
      text: 'Faça checkout de branches, branches remotos, tags ou commits, crie branches e tags, faça merge para HEAD ou elimine branches locais com avisos de confirmação.',
      images: [
        {
          alt: 'Menu de contexto do botão direito num branch no Git Visualizer com opções Focus, Copy name, Hide, Check out, Merge, Create branch e Delete branch',
        },
      ],
    },
    {
      title: 'Guia integrado e atalhos de teclado',
      text: 'Prima ? a qualquer momento para ver a legenda do mapa e todos os atalhos — esticar o tempo ([ / ]), alternar vistas (V), mostrar ou ocultar a barra lateral (B) ou saltar para HEAD (H).',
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
      text: 'Desloque-se e faça zoom no repositório num canvas HTML5 onde os commits mais recentes ficam à esquerda e o tempo corre para a direita, com um minimapa ao vivo para saltar para qualquer ponto.',
    },
    {
      title: 'Lista virtualizada de commits',
      text: 'Alterne para uma lista compacta com um commit por linha (V), etiquetas de branch ligadas às pontas, avatares ou iniciais dos autores, barras +/− por commit e datas.',
    },
    {
      title: 'Inspetor de commits e diffs nativos do VS Code',
      text: 'Selecione qualquer commit para ver a mensagem completa, autor, etiquetas de branch/tag/HEAD, hash copiável, links para os pais e ficheiros alterados que abrem o diff lado a lado do VS Code.',
    },
    {
      title: 'Comparar quaisquer dois commits',
      text: 'Faça Ctrl+clique num segundo commit (ou botão direito → Compare with HEAD) para inspecionar todos os ficheiros alterados entre ambos, abrir diffs e copiar o intervalo de commits.',
    },
    {
      title: 'Barra lateral e foco de branches',
      text: 'Agrupe branches locais, remotos, fundidos e com tag; clique para focar e centrar num branch, ou oculte branches e secções do mapa.',
    },
    {
      title: 'Pesquisa instantânea',
      text: 'Encontre branches, mensagens de commit, autores e hashes a partir da barra de ferramentas (/ ou Ctrl+F).',
    },
    {
      title: 'Temas escuro e claro do VS Code',
      text: 'Acompanha automaticamente o tema do VS Code com paletas de branches verificadas para contraste em editores escuros e claros.',
    },
    {
      title: 'Filtro por autor',
      text: 'Filtre o mapa ou a lista por um contribuidor — ou por “Only my commits” usando a sua configuração Git local.',
    },
    {
      title: 'Ações Git com o botão direito',
      text: 'Faça checkout, crie branches e tags, faça merge para HEAD e elimine branches locais com confirmações modais e avisos de segurança para branches não fundidos.',
    },
    {
      title: 'Zoom semântico e eixo temporal independente',
      text: 'Afaste o zoom para ver as linhas de branch, aproxime para ver commits e mensagens, ou arraste e rode sobre o cabeçalho de datas para esticar ou comprimir o tempo sem alterar a altura das linhas.',
    },
    {
      title: 'Reutilização compacta de faixas e encurtamento de linhas',
      text: 'As linhas dos branches são reutilizadas quando o trabalho termina para que dezenas de branches se mantenham compactos. Linhas longas de bifurcação e merge encurtam-se em atalhos clicáveis, e os branches fundidos podem ficar esbatidos.',
    },
    {
      title: 'Pull requests e avatares do GitHub',
      text: 'Associa pull requests abertos do GitHub aos respetivos branches no mapa, na barra lateral e nos detalhes do commit, e carrega avatares de autores do GitHub (com iniciais coloridas como alternativa).',
    },
    {
      title: 'Alterações por confirmar e Source Control',
      text: 'Um ponto tracejado junto ao marcador luminoso de HEAD indica alterações por confirmar; clique nele para abrir a vista Source Control do VS Code.',
    },
    {
      title: 'Atualização automática e workspaces multi-repositório',
      text: 'Monitoriza o estado do repositório para atualizar o grafo automaticamente após commits, checkouts e pulls, e permite escolher qual repositório abrir em workspaces com vários repositórios.',
    },
    {
      title: 'Motor de canvas rápido e definições configuráveis',
      text: 'Construído com Preact e HTML5 Canvas sobre a CLI local do Git. Configure o máximo de commits (100–50 000), branches remotos, botão na barra de estado e pull requests nas definições do VS Code.',
    },
  ],
  releases: [
    {
      highlights: [
        'Primeira versão pública em código-fonte no GitHub (nome no manifesto: Git Graph Map, VS Code 1.93+).',
        'Vista de mapa 2D interativa com zoom semântico, escala independente do eixo temporal, minimapa, reutilização de faixas, atalhos em linhas encurtadas e branches fundidos esbatidos.',
        'Lista virtualizada de commits com etiquetas de branch, avatares/iniciais de autores do GitHub e barras +/− por commit.',
        'Detalhes de commit com diffs nativos do VS Code, comparação de dois commits (Ctrl+clique), barra lateral de branches, pesquisa, filtro por autor, emblemas de PR do GitHub e ações Git com o botão direito.',
      ],
    },
  ],
  install: [
    {
      label: 'Compilar e instalar .vsix',
      intro:
        'O Git Visualizer está disponível diretamente no GitHub enquanto a publicação no Visual Studio Code Marketplace é preparada. Compile o pacote `.vsix` e instale-o no VS Code com alguns comandos.',
      steps: [
        { title: 'Clonar o repositório e instalar dependências' },
        { title: 'Compilar e empacotar a extensão .vsix' },
        {
          title: 'Instalar no Visual Studio Code',
          text: 'Instale pelo terminal ou abra Extensões no VS Code → menu `…` → Install from VSIX… e selecione `git-graph-map-0.4.0.vsix`.',
        },
        {
          title: 'Abrir um repositório Git e iniciar',
          text: 'Clique no botão Graph na barra de estado, no ícone de grafo na barra de título do Source Control, ou execute `Git Graph: Open` na Paleta de Comandos (`Ctrl+Shift+P`).',
        },
      ],
    },
    {
      label: 'Experimentar no navegador',
      intro:
        'Quer explorar a interface antes de instalar no VS Code? O repositório inclui um servidor de pré-visualização autónomo que corre a webview real sobre qualquer repositório Git local — ou sobre um repositório de exemplo gerado com 45 branches.',
      steps: [
        { title: 'Clonar e instalar dependências' },
        { title: 'Gerar o repositório de exemplo com 45 branches (opcional)' },
        {
          title: 'Iniciar o servidor de pré-visualização',
          text: 'Abra `http://localhost:5178` no navegador. Passe qualquer caminho de repositório local (`node dev/serve.mjs /caminho/para/repo`) para inspecionar o seu próprio projeto.',
        },
      ],
    },
  ],
  requirements: [
    {
      label: 'Editor',
      items: ['Visual Studio Code 1.93 ou mais recente', 'Extensão Git integrada do VS Code ativa (`git.enabled`: `true`)'],
    },
    {
      label: 'Sistema',
      items: ['Git CLI instalado e acessível ao VS Code'],
    },
    {
      label: 'Para compilar a partir do código-fonte',
      items: ['Node.js 20 ou mais recente e npm'],
    },
    {
      label: 'Opcional',
      items: [
        'Um remoto no GitHub para emblemas de pull requests abertos e avatares de autores (repositórios públicos funcionam sem iniciar sessão; repositórios privados usam a autenticação GitHub do VS Code)',
      ],
    },
  ],
  tested: [
    '27 testes unitários automatizados com Vitest em 4 suites, cobrindo leitura de git log, refs e numstat, disposição de faixas do mapa 2D, vista de lista e correspondência de remotos/PRs do GitHub.',
    'Verificado na pré-visualização autónoma da webview com um repositório de 1105 commits e 45 branches, nos temas escuro e claro do VS Code.',
  ],
  limitations: [
    'Ainda não está publicado no Visual Studio Code Marketplace nem no Open VSX; instale compilando o `.vsix` a partir do GitHub.',
    'Os emblemas de pull requests e os avatares de autores por commit suportam atualmente apenas remotos do GitHub; outros servidores Git mostram na mesma todo o histórico e iniciais coloridas.',
    'O histórico tem um limite predefinido de 3000 commits para manter a fluidez — aumente `gitGraphMap.maxCommits` (até `50000`) nas definições do VS Code para repositórios mais extensos.',
    'O manifesto do pacote define atualmente `license: UNLICENSED` enquanto o licenciamento e os metadados do Marketplace estão a ser finalizados.',
  ],
  troubleshooting: [
    {
      q: '“Git Graph needs the built-in Git extension”',
      a: 'Ative a extensão Git integrada do VS Code definindo `git.enabled` como `true` nas Definições, recarregue a janela e volte a executar `Git Graph: Open`.',
    },
    {
      q: '“No git repository is open”',
      a: 'Abra uma pasta que contenha um diretório `.git` (ou execute `git init`). Quando há vários repositórios abertos num workspace, o Git Graph abre o do editor ativo ou pede para escolher um.',
    },
    {
      q: 'Faltam commits mais antigos no grafo',
      a: 'Por predefinição, a extensão carrega os 3000 commits mais recentes (a barra de ferramentas mostra “newest only” quando truncado). Aumente `gitGraphMap.maxCommits` nas Definições do VS Code até `50000` e clique em Refresh.',
    },
    {
      q: 'Os pull requests não aparecem num repositório privado do GitHub',
      a: 'Clique no ícone de pull requests na barra de ferramentas e escolha Sign in with GitHub para que o VS Code forneça uma sessão GitHub. Confirme também que `gitGraphMap.showPullRequests` está ativo.',
    },
    {
      q: 'O botão da barra de estado não está visível',
      a: 'O botão `Graph` aparece assim que é detetado um repositório Git e `gitGraphMap.showStatusBar` é `true`. Também pode abrir o painel na barra de título do Source Control ou pela Paleta de Comandos (`Git Graph: Open`).',
    },
  ],
  links: [
    { label: 'Código-fonte no GitHub' },
    { label: 'Manifesto da extensão (package.json)' },
    { label: 'Atalhos de teclado e ajuda' },
    { label: 'Issues abertos' },
  ],
  feedback: [
    { label: 'Reportar um erro', text: 'Falha de disposição, ação avariada ou problema de compatibilidade.' },
    { label: 'Sugerir uma funcionalidade', text: 'Uma ideia para o mapa, a lista ou o fluxo Git.' },
    { label: 'Colocar uma questão', text: 'Compilação a partir do código-fonte, definições ou utilização.' },
    { label: 'Ver issues abertos', text: 'Veja o que já é conhecido e o que está a ser trabalhado.' },
  ],
  cta: {
    title: 'Compreenda o seu código. Visualize o seu progresso.',
    text: 'Instale o Git Visualizer a partir do código-fonte, explore o repositório no GitHub ou fale com a equipa da ViVia.',
  },
};

export default projectPt;

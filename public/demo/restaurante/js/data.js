/* ViVia — conteúdos da carta e da galeria (dados demonstrativos).
   Cada imagem existe em assets/img/<nome>-800.webp e <nome>-1600.webp. */

window.VIVIA = {
  /* proporções reais das imagens (altura para largura 800) */
  ratios: {
    pao: 532, 'caldo-verde': 563, vieira: 1200, gambas: 1200, polvo: 533,
    robalo: 1200, salmao: 533, linguine: 800, costeleta: 533, novilho: 1208, 'porco-preto': 530,
    figos: 524, 'bolo-bolacha': 1066, framboesa: 1000, chocolate: 1200,
    vinho: 1188, cocktail: 583, 'old-fashioned': 534, 'cocktail-2': 533,
    'peixe-gelo': 600, 'sala-luz': 1200, especiarias: 1200, 'bar-balcao': 600,
    corte: 1200, mercado: 533, cozinha: 533, 'cozinha-cobre': 571, 'sala-verde': 559
  },

  menu: [
    {
      id: 'entradas',
      label: 'Entradas',
      intro: 'Para abrir o apetite e partilhar ao centro da mesa.',
      dishes: [
        { id: 'pao', name: 'Pão da casa & manteiga fumada', desc: 'Pão de fermentação lenta, manteiga dos Açores fumada em lenha de oliveira, flor de sal de Castro Marim.', price: '4,50', img: 'pao', alt: 'Pães rústicos de fermentação lenta com espigas de trigo.', tags: ['Vegetariano'] },
        { id: 'caldo-verde', name: 'Caldo verde, outra vez', desc: 'Veludo de couve galega, azeite de Trás-os-Montes e chouriço de porco preto crocante.', price: '9', img: 'caldo-verde', alt: 'Creme verde servido num prato fundo branco, com um palito de pão.', tags: [] },
        { id: 'vieira', name: 'Vieira dos Açores braseada', desc: 'Tártaro de morango e pepino, emulsão de pimento assado.', price: '16', img: 'vieira', alt: 'Vieira braseada sobre tártaro de morango e pepino.', tags: ['Assinatura', 'Sem glúten'] },
        { id: 'gambas', name: 'Gambas do Algarve na brasa', desc: 'Lima, hortelã e manteiga de alho negro.', price: '18', img: 'gambas', alt: 'Duas gambas grelhadas com lima e hortelã num prato preto.', tags: ['Sem glúten'] },
        { id: 'atum', name: 'Tártaro de atum dos Açores', desc: 'Atum rabilho cortado à faca, gema curada, alcaparra frita e tostas de broa.', price: '17', tags: [] }
      ]
    },
    {
      id: 'principais',
      label: 'Pratos Principais',
      intro: 'Do mar e da terra, cozinhados no fogo de lenha.',
      dishes: [
        { id: 'robalo', name: 'Robalo selvagem', desc: 'Robalo de linha, puré de couve-flor, salsa de maçã verde e beurre blanc de Vinho Verde.', price: '29', img: 'robalo', alt: 'Posta de robalo com salsa de maçã verde, servida num prato branco.', tags: ['Peixe do dia'] },
        { id: 'linguine', name: 'Linguine de amêijoas à Bulhão Pato', desc: 'Amêijoa de Setúbal, alho, coentros, limão e vinho branco.', price: '26', img: 'linguine', alt: 'Linguine com amêijoas, malagueta e limão.', tags: ['Assinatura'] },
        { id: 'polvo', name: 'Polvo à lagareiro', desc: 'Polvo assado no forno a lenha, batata a murro, azeite de alho e coentros.', price: '28', img: 'polvo', alt: 'Polvo assado com camarões, limão grelhado e arroz numa tábua.', tags: ['Sem glúten'] },
        { id: 'salmao', name: 'Salmão braseado & legumes da horta', desc: 'Legumes de época salteados, molho de citrinos e gengibre.', price: '24', img: 'salmao', alt: 'Lombo de salmão braseado sobre legumes salteados num prato preto.', tags: [] },
        { id: 'porco-preto', name: 'Costeleta de porco preto', desc: 'Porco preto do Alentejo, migas de broa e grelos salteados, maçã assada.', price: '27', img: 'porco-preto', alt: 'Costeleta de porco grelhada com maçã caramelizada e brócolos.', tags: [] },
        { id: 'novilho', name: 'Lombo de novilho', desc: 'Espargos verdes, chalotas confitadas e redução de vinho do Porto.', price: '32', img: 'novilho', alt: 'Lombo de novilho grelhado com espargos verdes e molho escuro.', tags: ['Sem glúten'] },
        { id: 'costeleta', name: 'Costeleta de novilho maturada', desc: 'Maturada 45 dias, brasa de azinho, batata frita em gordura de pato. Para duas pessoas.', price: '78', img: 'costeleta', alt: 'Costeleta de novilho numa frigideira de ferro com batata frita e alecrim.', tags: ['Assinatura', 'Para partilhar'] }
      ]
    },
    {
      id: 'sobremesas',
      label: 'Sobremesas',
      intro: 'O doce português, revisitado com leveza.',
      dishes: [
        { id: 'figos', name: 'Figos, mel e requeijão', desc: 'Figos de Torres Novas, requeijão da Serra, mel de rosmaninho e romã.', price: '11', img: 'figos', alt: 'Figos abertos com framboesas e romã num prato branco.', tags: ['Assinatura', 'Vegetariano'] },
        { id: 'bolo-bolacha', name: 'Bolo de bolacha revisitado', desc: 'Mascarpone, café de saco, cacau amargo e bolacha Maria tostada.', price: '9', img: 'bolo-bolacha', alt: 'Fatia de bolo em camadas com cacau e cerejas.', tags: ['Vegetariano'] },
        { id: 'framboesa', name: 'Pão-de-ló de framboesa', desc: 'Framboesas frescas, natas batidas com baunilha de Madagáscar.', price: '10', img: 'framboesa', alt: 'Fatia de bolo de camadas com framboesas frescas.', tags: ['Vegetariano'] },
        { id: 'chocolate', name: 'Tarte de chocolate 70%', desc: 'Chocolate negro, flor de sal e azeite virgem extra.', price: '10', img: 'chocolate', alt: 'Fatias de bolo de chocolate escuro com cobertura brilhante.', tags: ['Vegetariano'] },
        { id: 'nata', name: 'Pastel de nata da casa', desc: 'Acabado de sair do forno, com canela e açúcar em pó.', price: '3,50', tags: ['Vegetariano'] }
      ]
    },
    {
      id: 'bebidas',
      label: 'Bebidas',
      intro: 'Vinhos portugueses, cocktails de autor e licores da casa.',
      dishes: [
        { id: 'tinto', name: 'Tinto do Douro · seleção da casa', desc: 'Touriga Nacional e Touriga Franca. Copo 8 € · Garrafa 34 €.', price: '8', img: 'vinho', alt: 'Copo de vinho tinto com uvas e folhas de videira.', tags: ['Copo'] },
        { id: 'alvarinho', name: 'Alvarinho · Monção e Melgaço', desc: 'Fresco, mineral e cítrico. Copo 7 € · Garrafa 30 €.', price: '7', tags: ['Copo'] },
        { id: 'ginja', name: 'Ginja Sour', desc: 'Ginja de Óbidos, limão, clara de ovo e amora silvestre.', price: '12', img: 'cocktail', alt: 'Cocktail escuro com gelo picado, amoras e lima desidratada.', tags: ['Cocktail da casa'] },
        { id: 'medronho', name: 'Old Fashioned de medronho', desc: 'Aguardente de medronho do Algarve, bitters e casca de laranja.', price: '13', img: 'old-fashioned', alt: 'Bebida âmbar a ser vertida para um copo com uma grande pedra de gelo.', tags: ['Cocktail da casa'] },
        { id: 'alecrim', name: 'Tónico de alecrim', desc: 'Gin português, tónica artesanal, alecrim e toranja.', price: '12', img: 'cocktail-2', alt: 'Cocktail âmbar com guarnição de ervas num balcão iluminado.', tags: [] },
        { id: 'harmonizacao', name: 'Harmonização de vinhos', desc: 'Cinco copos escolhidos pelo nosso escanção para acompanhar o jantar.', price: '45', tags: ['Por pessoa'] },
        { id: 'agua', name: 'Água mineral', desc: 'Água do Luso ou Água das Pedras, 75 cl.', price: '3', tags: [] }
      ]
    }
  ],

  gallery: [
    { img: 'peixe-gelo', cat: 'produto', size: 'big', alt: 'Peixe fresco, carabineiros e bivalves sobre gelo picado.', cap: 'O que chegou hoje da lota' },
    { img: 'sala-luz', cat: 'ambiente', size: 'tall', alt: 'Sala de jantar com toalhas brancas, candeeiros de parede e luz quente.', cap: 'A sala, ao cair da noite' },
    { img: 'cozinha-cobre', cat: 'cozinha', size: 'tall', alt: 'Cozinha profissional com candeeiros de cobre sobre o passe.', cap: 'O passe, antes do serviço' },
    { img: 'especiarias', cat: 'produto', size: 'tall', alt: 'Colheres de especiarias, malaguetas e ervas sobre uma superfície clara.', cap: 'Especiarias da casa' },
    { img: 'bar-balcao', cat: 'ambiente', size: 'wide', alt: 'Balcão de bar com bancos altos e luzes suspensas.', cap: 'O balcão do bar' },
    { img: 'corte', cat: 'cozinha', size: 'tall', alt: 'Mãos a picar legumes numa tábua de corte.', cap: 'Mise en place' },
    { img: 'mercado', cat: 'produto', size: 'wide', alt: 'Banca de mercado repleta de frutas e legumes de época.', cap: 'Produto de época' },
    { img: 'cozinha', cat: 'cozinha', size: 'wide', alt: 'Cozinheiros a trabalhar numa cozinha profissional iluminada.', cap: 'A cozinha em serviço' },
    { img: 'cocktail', cat: 'ambiente', size: 'wide', alt: 'Cocktail escuro com gelo picado, amoras e lima desidratada sobre o balcão.', cap: 'Ginja Sour, ao balcão' }
  ]
};
